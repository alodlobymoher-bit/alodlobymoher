import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PayNowButton } from '@/components/checkout/PayNowButton';
import { formatPrice } from '@/lib/format';
import { formatOrderNumber } from '@/lib/pricing';
import { db } from '@/lib/server/db';
import { clientIpFromHeaders } from '@/lib/server/clientIp';
import { rateLimit } from '@/lib/server/rateLimit';
import { razorpayConfig } from '@/lib/server/razorpay';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Your order | ALO DLO',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

const HEADLINES = {
  PENDING: 'We have your order',
  CONFIRMED: 'Your order is confirmed',
  PROCESSING: 'Your order is being prepared',
  SHIPPED: 'Your order is on its way',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'This order was cancelled',
};

export default async function OrderStatusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const limit = await rateLimit(`order-view:${await clientIpFromHeaders()}`, 60, 600);
  if (!limit.ok) return <p className="py-24 text-center text-sm">Too many requests. Please try again shortly.</p>;

  const order = await db.order.findUnique({ where: { publicToken: token.slice(0, 80) }, include: { items: true } });
  if (!order) notFound();

  const unpaid = order.paymentStatus === 'UNPAID' && order.status === 'PENDING';
  const canPayOnline = unpaid && order.paymentMethod === 'ONLINE' && razorpayConfig() !== null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 space-y-8">
      <div className="space-y-2">
        <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
          Order {formatOrderNumber(order.seq)}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl">{HEADLINES[order.status]}</h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Payment: {order.paymentStatus === 'PAID' ? 'received' : order.paymentStatus === 'REFUNDED' ? 'refunded' : 'pending'}
          {unpaid && order.paymentMethod === 'MANUAL' && '. Our team will contact you to arrange payment.'}
        </p>
        {order.trackingNumber && (
          <p className="text-sm">Tracking: <strong>{order.courier} {order.trackingNumber}</strong></p>
        )}
      </div>

      {canPayOnline && <PayNowButton token={order.publicToken} />}

      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <ul className="divide-y divide-[var(--border-hairline)]">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 flex justify-between gap-4 text-sm">
              <span>
                {item.title}
                <span className="block text-xs text-[var(--ink-secondary)]">{item.variantLabel} × {item.quantity}</span>
              </span>
              <span className="whitespace-nowrap">{formatPrice(item.lineTotalInr)}</span>
            </li>
          ))}
        </ul>
        <dl className="text-sm space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotalInr)}</dd></div>
          {order.discountInr > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>-{formatPrice(order.discountInr)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shippingInr ? formatPrice(order.shippingInr) : 'Complimentary'}</dd></div>
          <div className="flex justify-between font-semibold text-base"><dt>Total</dt><dd>{formatPrice(order.totalInr)}</dd></div>
        </dl>
        <p className="text-sm text-[var(--ink-secondary)] border-t border-[var(--border-hairline)] pt-3">
          Shipping to {order.shipName}, {order.shipCity} {order.shipPincode}
        </p>
      </div>

      <p className="text-xs text-[var(--ink-muted)]">
        Keep this page&apos;s link to check on your order. <Link href="/shop" className="underline">Continue shopping</Link>
      </p>
    </div>
  );
}
