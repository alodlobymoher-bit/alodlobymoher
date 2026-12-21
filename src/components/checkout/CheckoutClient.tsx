'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { postJson } from '@/lib/client/postJson';
import { payWithRazorpay } from '@/lib/client/razorpay';
import { useCartSummary } from '@/lib/client/useCartSummary';
import { formatPrice } from '@/lib/format';
import type { PaymentRequest } from '@/lib/server/orders';

const FIELDS = [
  { name: 'name', label: 'Full name', autoComplete: 'name', max: 100 },
  { name: 'email', label: 'Email', autoComplete: 'email', type: 'email', max: 200 },
  { name: 'phone', label: 'Phone', autoComplete: 'tel', type: 'tel', max: 16 },
  { name: 'line1', label: 'Address', autoComplete: 'address-line1', max: 200, wide: true },
  { name: 'line2', label: 'Apartment, landmark (optional)', autoComplete: 'address-line2', max: 200, wide: true, optional: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2', max: 80 },
  { name: 'state', label: 'State', autoComplete: 'address-level1', max: 80 },
  { name: 'pincode', label: 'PIN code', autoComplete: 'postal-code', max: 6, pattern: '\\d{6}' },
];

export function CheckoutClient() {
  const router = useRouter();
  const { cart, giftOptions, clearCart, totalCartCount } = useStore();
  const { summary, coupon, couponError, loading } = useCartSummary();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<'' | 'placing' | 'confirming'>('');

  // A retry of the same bag reuses the key, so a lost response never creates a second order.
  const cartSignature = JSON.stringify([cart, coupon?.code]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const idempotencyKey = useMemo(() => crypto.randomUUID(), [cartSignature]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const { token, payment } = await postJson<{ token: string; payment: PaymentRequest | null }>('/api/checkout', {
        ...address,
        idempotencyKey,
        items: summary.lines.map((line) => ({ variantId: line.variant.id, quantity: line.quantity })),
        couponCode: coupon?.code ?? '',
        includeSignatureBag: giftOptions.includeSignatureBag,
        giftNote: giftOptions.giftNote,
      });
      setPlaced('placing');
      clearCart();
      // If payment is closed or fails, the order page offers it again.
      if (payment) await payWithRazorpay(payment, token, () => setPlaced('confirming')).catch(() => {});
      router.push(`/order/${token}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  if (placed === 'confirming') return <Notice>Payment received — confirming your order…</Notice>;
  if (placed) return <Notice>Placing your order…</Notice>;
  if (loading && totalCartCount > 0) return <Notice>Opening your bag…</Notice>;
  if (!summary.lines.length) {
    return (
      <Notice>
        Your bag is empty.{' '}
        <Link href="/shop" className="text-[var(--brand-magenta)] underline">Browse the collection</Link>
      </Notice>
    );
  }

  const inputClass =
    'w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-magenta)]';

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-12 grid lg:grid-cols-12 gap-10 items-start">
      <form onSubmit={submit} className="lg:col-span-7 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl">Checkout</h1>
        <div className="grid sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <label key={f.name} className={`space-y-1 ${f.wide ? 'sm:col-span-2' : ''}`}>
              <span className="text-xs text-[var(--ink-secondary)]">{f.label}</span>
              <input
                className={inputClass}
                name={f.name}
                type={f.type ?? 'text'}
                autoComplete={f.autoComplete}
                maxLength={f.max}
                pattern={f.pattern}
                required={!f.optional}
              />
            </label>
          ))}
        </div>
        {(error || couponError) && <p role="alert" className="text-sm text-[var(--brand-magenta-deep)] font-medium">{error || couponError}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white py-4 text-xs tracking-[0.24em] uppercase font-semibold disabled:opacity-60 cursor-pointer"
        >
          {busy ? 'Placing order…' : `Place order · ${formatPrice(summary.totalInr)}`}
        </button>
        <p className="text-xs text-[var(--ink-muted)]">We currently ship within India. You are charged in Indian rupees.</p>
        <p className="text-xs text-[var(--ink-muted)]">
          By placing your order you agree to our{' '}
          <Link href="/policies/terms" className="underline hover:text-[var(--brand-magenta)]">Terms</Link>,{' '}
          <Link href="/policies/shipping" className="underline hover:text-[var(--brand-magenta)]">Shipping</Link> and{' '}
          <Link href="/policies/returns" className="underline hover:text-[var(--brand-magenta)]">Returns</Link> policies, and our{' '}
          <Link href="/policies/privacy" className="underline hover:text-[var(--brand-magenta)]">Privacy Policy</Link>.
        </p>
      </form>

      <aside className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 space-y-4">
        <h2 className="font-display text-xl">Your bag</h2>
        <ul className="divide-y divide-[var(--border-hairline)]">
          {summary.lines.map((line) => (
            <li key={line.cartItemId} className="py-3 flex justify-between gap-4 text-sm">
              <span>
                {line.product.title}
                <span className="block text-xs text-[var(--ink-secondary)]">{line.variant.label} × {line.quantity}</span>
                {line.quantity > line.variant.stockCount && (
                  <span className="block text-xs text-[var(--brand-magenta-deep)]">Only {line.variant.stockCount} available</span>
                )}
              </span>
              <span className="whitespace-nowrap">{formatPrice(line.lineTotalInr)}</span>
            </li>
          ))}
        </ul>
        <dl className="text-sm space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(summary.subtotalInr)}</dd></div>
          {summary.discountInr > 0 && (
            <div className="flex justify-between text-[var(--brand-magenta)]"><dt>{summary.appliedPromoLabel}</dt><dd>-{formatPrice(summary.discountInr)}</dd></div>
          )}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{summary.shippingInr ? formatPrice(summary.shippingInr) : 'Complimentary'}</dd></div>
          <div className="flex justify-between font-semibold text-base pt-2 border-t border-[var(--border-hairline)]"><dt>Total</dt><dd>{formatPrice(summary.totalInr)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="min-h-[50vh] grid place-items-center px-4 text-sm text-center">{children}</div>;
}
