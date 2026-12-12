'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { postJson } from '@/lib/client/postJson';
import { payWithRazorpay } from '@/lib/client/razorpay';
import type { PaymentRequest } from '@/lib/server/orders';

export function PayNowButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pay = async () => {
    setBusy(true);
    setError('');
    try {
      const { payment } = await postJson<{ payment: PaymentRequest }>('/api/checkout/pay', { token });
      await payWithRazorpay(payment, token);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="bg-[var(--brand-magenta)] text-white px-8 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold disabled:opacity-60 cursor-pointer"
      >
        {busy ? 'Opening payment…' : 'Pay now'}
      </button>
      {error && <p role="alert" className="text-sm text-[var(--brand-magenta-deep)]">{error}</p>}
    </div>
  );
}
