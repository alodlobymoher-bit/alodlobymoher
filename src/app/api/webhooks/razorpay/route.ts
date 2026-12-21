import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/server/db';
import { markPaid } from '@/lib/server/orders';
import { verifyWebhookSignature } from '@/lib/server/razorpay';

interface Entity {
  id?: string;
  order_id?: string;
  payment_id?: string;
  amount?: number;
  status?: string;
}

/** Server-to-server: authenticated by the HMAC signature, not by cookies or origin. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > 200_000 || !verifyWebhookSignature(raw, req.headers.get('x-razorpay-signature') ?? '')) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }

  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity?: Entity }; refund?: { entity?: Entity } };
  };
  const payment = event.payload?.payment?.entity;
  const refund = event.payload?.refund?.entity;

  if ((event.event === 'payment.captured' || event.event === 'order.paid') && payment?.order_id) {
    const order = await db.order.findUnique({ where: { razorpayOrderId: payment.order_id } });
    if (order && payment.amount === order.totalInr * 100) await markPaid(order.id, payment.id ?? null, 'razorpay');
    else if (order) console.warn(`Razorpay ${event.event} amount ${payment.amount} does not match order ${order.id}; ignored.`);
  }

  if (event.event === 'refund.processed' && refund?.payment_id) {
    const order = await db.order.findFirst({ where: { razorpayPaymentId: refund.payment_id } });
    // Partial refunds are noted but leave the order marked as paid.
    if (order && order.paymentStatus === 'PAID') {
      const full = refund.amount === order.totalInr * 100;
      if (full) await db.order.update({ where: { id: order.id }, data: { paymentStatus: 'REFUNDED' } });
      await db.orderEvent.create({
        data: {
          orderId: order.id,
          actor: 'razorpay',
          message: `${full ? 'Full' : 'Partial'} refund of ₹${(refund.amount ?? 0) / 100} processed.`,
        },
      });
    }
  }

  return NextResponse.json({ ok: true });
}
