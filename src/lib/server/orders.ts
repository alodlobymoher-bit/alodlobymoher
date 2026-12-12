import 'server-only';
import { randomBytes } from 'node:crypto';
import { Prisma, type OrderStatus } from '@prisma/client';
import { revalidateTag } from 'next/cache';
import { ORDER_TRANSITIONS } from '@/lib/order-status';
import { computeTotals, formatOrderNumber, LOW_STOCK_THRESHOLD } from '@/lib/pricing';
import { db } from './db';
import { queueOrderEmail } from './email';
import { ApiError } from './http';
import { createRazorpayOrder, razorpayConfig } from './razorpay';

/** How long unpaid stock stays reserved. */
const ONLINE_HOLD_MINUTES = 30;
const MANUAL_HOLD_HOURS = 72;
const MAX_OPEN_UNPAID_ORDERS = 3;

type Tx = Prisma.TransactionClient;

export interface CheckoutInput {
  idempotencyKey: string;
  items: { variantId: string; quantity: number }[];
  email: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  couponCode: string;
  includeSignatureBag: boolean;
  giftNote: string;
}

export async function findCoupon(code: string) {
  if (!code) return null;
  const coupon = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) return null;
  return coupon;
}

/** Puts an order's units back on the shelf, at most once. */
async function restoreStock(tx: Tx, orderId: string) {
  const claimed = await tx.order.updateMany({
    where: { id: orderId, stockRestored: false },
    data: { stockRestored: true },
  });
  if (!claimed.count) return false;
  const items = await tx.orderItem.findMany({ where: { orderId, variantId: { not: null } } });
  for (const item of items) {
    await tx.productVariant.updateMany({
      where: { id: item.variantId! },
      data: { stockCount: { increment: item.quantity } },
    });
  }
  return true;
}

/** Lazy cleanup: called from checkout, the admin order list and the daily cron. */
export async function releaseExpiredOrders(): Promise<number> {
  const expired = await db.order.findMany({
    where: { status: 'PENDING', paymentStatus: 'UNPAID', reservationExpiresAt: { lt: new Date() } },
    select: { id: true },
    take: 50,
  });
  let released = 0;
  for (const { id } of expired) {
    released += await db.$transaction(async (tx) => {
      const cancelled = await tx.order.updateMany({
        where: { id, status: 'PENDING', paymentStatus: 'UNPAID' },
        data: { status: 'CANCELLED', reservationExpiresAt: null },
      });
      if (!cancelled.count) return 0;
      await restoreStock(tx, id);
      await tx.orderEvent.create({ data: { orderId: id, message: 'Cancelled: not paid in time, stock released.' } });
      return 1;
    });
  }
  if (released) revalidateTag('catalog');
  return released;
}

export interface PaymentRequest {
  keyId: string;
  orderId: string;
  amount: number;
  name: string;
  email: string;
  phone: string;
}

/** Creates (or reuses) the Razorpay order for an unpaid online order. */
export async function paymentRequestFor(orderId: string): Promise<PaymentRequest | null> {
  const cfg = razorpayConfig();
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId } });
  if (!cfg || order.paymentMethod !== 'ONLINE') return null;
  if (order.paymentStatus !== 'UNPAID' || order.status !== 'PENDING') return null;

  let razorpayOrderId = order.razorpayOrderId;
  if (!razorpayOrderId) {
    try {
      razorpayOrderId = await createRazorpayOrder(order.totalInr, formatOrderNumber(order.seq));
    } catch (error) {
      console.error(error);
      throw new ApiError(502, 'Payment could not be started. Please retry in a moment.');
    }
    await db.order.update({ where: { id: order.id }, data: { razorpayOrderId } });
  }
  return {
    keyId: cfg.keyId,
    orderId: razorpayOrderId,
    amount: order.totalInr * 100,
    name: order.shipName,
    email: order.email,
    phone: order.shipPhone,
  };
}

export async function createOrder(input: CheckoutInput) {
  const existing = await db.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { id: true, publicToken: true },
  });
  if (existing) return existing;

  await releaseExpiredOrders();

  const open = await db.order.count({
    where: { email: input.email, status: 'PENDING', paymentStatus: 'UNPAID' },
  });
  if (open >= MAX_OPEN_UNPAID_ORDERS) {
    throw new ApiError(429, 'You have unpaid orders open. Please complete or wait for them before ordering again.');
  }

  const quantities = new Map<string, number>();
  for (const item of input.items) {
    quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
  }

  const variants = await db.productVariant.findMany({
    where: { id: { in: [...quantities.keys()] }, product: { status: 'ACTIVE', category: { isActive: true } } },
    include: { product: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } } },
  });
  if (variants.length !== quantities.size) {
    throw new ApiError(409, 'Something in your bag is no longer available. Remove it and try again.');
  }

  const coupon = await findCoupon(input.couponCode);
  if (input.couponCode && !coupon) throw new ApiError(400, 'That code is not valid any more.');

  // Prices always come from the database, never from the browser.
  const lines = variants.map((variant) => {
    const quantity = quantities.get(variant.id)!;
    return {
      productId: variant.productId,
      variantId: variant.id,
      title: variant.product.title,
      variantLabel: variant.label,
      sku: variant.sku,
      imageUrl: variant.product.images[0]?.url ?? '',
      unitPriceInr: variant.priceInr,
      quantity,
      lineTotalInr: variant.priceInr * quantity,
    };
  });
  const subtotalInr = lines.reduce((sum, line) => sum + line.lineTotalInr, 0);
  const totals = computeTotals(subtotalInr, coupon?.percentOff ?? 0);
  const online = razorpayConfig() !== null;
  const holdMs = online ? ONLINE_HOLD_MINUTES * 60_000 : MANUAL_HOLD_HOURS * 3_600_000;

  let lowStock = false;
  const order = await db.$transaction(
    async (tx) => {
      // Fixed lock order avoids deadlocks between concurrent checkouts.
      for (const line of [...lines].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
        const taken = await tx.productVariant.updateMany({
          where: { id: line.variantId, stockCount: { gte: line.quantity } },
          data: { stockCount: { decrement: line.quantity } },
        });
        if (!taken.count) {
          throw new ApiError(409, `Not enough stock left for ${line.title} (${line.variantLabel}).`);
        }
      }
      lowStock = variants.some((v) => v.stockCount - quantities.get(v.id)! <= LOW_STOCK_THRESHOLD);

      // A guest must not be able to rewrite someone else's customer record.
      const customer = await tx.customer.upsert({
        where: { email: input.email },
        update: {},
        create: { email: input.email, name: input.name, phone: input.phone },
      });

      return tx.order.create({
        data: {
          publicToken: randomBytes(24).toString('base64url'),
          idempotencyKey: input.idempotencyKey,
          customerId: customer.id,
          email: input.email,
          paymentMethod: online ? 'ONLINE' : 'MANUAL',
          subtotalInr,
          discountInr: totals.discountInr,
          shippingInr: totals.shippingInr,
          totalInr: totals.totalInr,
          couponCode: coupon?.code ?? null,
          includeSignatureBag: input.includeSignatureBag,
          giftNote: input.giftNote,
          shipName: input.name,
          shipPhone: input.phone,
          shipLine1: input.line1,
          shipLine2: input.line2,
          shipCity: input.city,
          shipState: input.state,
          shipPincode: input.pincode,
          reservationExpiresAt: new Date(Date.now() + holdMs),
          items: { create: lines },
          events: { create: { message: 'Order placed.' } },
        },
        select: { id: true, publicToken: true },
      });
    },
    { maxWait: 10_000, timeout: 20_000 }
  );

  if (lowStock) revalidateTag('catalog');
  if (!online) queueOrderEmail(order.id, 'placed');
  return order;
}

/** Safe to call from both the browser callback and the webhook; only the first call acts. */
export async function markPaid(orderId: string, paymentId: string | null, actor = 'system'): Promise<void> {
  const outcome = await db.$transaction(
    async (tx) => {
      const claimed = await tx.order.updateMany({
        where: { id: orderId, paymentStatus: 'UNPAID' },
        data: {
          paymentStatus: 'PAID',
          paidAt: new Date(),
          reservationExpiresAt: null,
          ...(paymentId ? { razorpayPaymentId: paymentId } : {}),
        },
      });
      if (!claimed.count) return null;

      const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
      let message = 'Payment received.';

      if (order.status === 'PENDING') {
        await tx.order.update({ where: { id: orderId }, data: { status: 'CONFIRMED' } });
      } else if (order.status === 'CANCELLED') {
        // Paid after the hold expired: take the stock back if it is all still there.
        const stock = await tx.productVariant.findMany({
          where: { id: { in: order.items.flatMap((i) => (i.variantId ? [i.variantId] : [])) } },
          select: { id: true, stockCount: true },
        });
        const available = new Map(stock.map((s) => [s.id, s.stockCount]));
        const canRevive = order.items.every((i) => i.variantId && (available.get(i.variantId) ?? 0) >= i.quantity);
        if (canRevive) {
          for (const item of order.items) {
            await tx.productVariant.update({
              where: { id: item.variantId! },
              data: { stockCount: { decrement: item.quantity } },
            });
          }
          await tx.order.update({ where: { id: orderId }, data: { status: 'CONFIRMED', stockRestored: false } });
          message = 'Payment received after the hold expired; order restored.';
        } else {
          message = 'Payment received for a cancelled order with no stock left. REFUND NEEDED.';
        }
      }
      await tx.orderEvent.create({ data: { orderId, actor, message } });
      return true;
    },
    { maxWait: 10_000, timeout: 20_000 }
  );
  if (outcome) queueOrderEmail(orderId, 'paid');
}

export interface OrderUpdate {
  status?: OrderStatus;
  paymentStatus?: 'PAID' | 'REFUNDED';
  courier?: string;
  trackingNumber?: string;
  adminNotes?: string;
}

export async function updateOrder(orderId: string, update: OrderUpdate, actor: string): Promise<void> {
  if (update.paymentStatus === 'PAID') await markPaid(orderId, null, actor);

  const { emailKind, stockChanged } = await db.$transaction(
    async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order) throw new ApiError(404, 'Order not found.');

      const data: Prisma.OrderUpdateInput = {};
      const messages: string[] = [];
      let emailKind: 'shipped' | 'delivered' | 'cancelled' | null = null;
      let stockChanged = false;

      for (const field of ['courier', 'trackingNumber', 'adminNotes'] as const) {
        const value = update[field];
        if (value !== undefined && value !== order[field]) data[field] = value;
      }
      if (data.courier !== undefined || data.trackingNumber !== undefined) messages.push('Tracking details updated.');

      if (update.paymentStatus === 'REFUNDED') {
        if (order.paymentStatus !== 'PAID') throw new ApiError(409, 'Only a paid order can be refunded.');
        data.paymentStatus = 'REFUNDED';
        messages.push('Marked as refunded.');
      }

      if (update.status && update.status !== order.status) {
        if (!ORDER_TRANSITIONS[order.status].includes(update.status)) {
          throw new ApiError(409, `An order cannot move from ${order.status} to ${update.status}.`);
        }
        // Compare-and-set, so two tabs cannot both apply a transition.
        const moved = await tx.order.updateMany({
          where: { id: orderId, status: order.status },
          data: { status: update.status, reservationExpiresAt: null },
        });
        if (!moved.count) throw new ApiError(409, 'This order changed meanwhile. Refresh and try again.');
        messages.push(`Status changed to ${update.status}.`);
        if (update.status === 'CANCELLED' || update.status === 'RETURNED') {
          stockChanged = await restoreStock(tx, orderId);
          if (stockChanged) messages.push('Stock returned to inventory.');
        }
        if (update.status === 'SHIPPED') emailKind = 'shipped';
        if (update.status === 'DELIVERED') emailKind = 'delivered';
        if (update.status === 'CANCELLED') emailKind = 'cancelled';
      }

      if (Object.keys(data).length) await tx.order.update({ where: { id: orderId }, data });
      if (messages.length) {
        await tx.orderEvent.createMany({ data: messages.map((message) => ({ orderId, actor, message })) });
      }
      return { emailKind, stockChanged };
    },
    { maxWait: 10_000, timeout: 20_000 }
  );

  if (stockChanged) revalidateTag('catalog');
  if (emailKind) queueOrderEmail(orderId, emailKind);
}
