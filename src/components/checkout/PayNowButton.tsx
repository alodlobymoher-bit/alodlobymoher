'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { postJson } from '@/lib/client/postJson';
import { payWithRazorpay } from '@/lib/client/razorpay';
import type { PaymentRequest } from '@/lib/server/orders';

type Stage = 'idle' | 'opening' | 'confirming';

export function PayNowButton({ token }: { token: string }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>('idle');
  const [error, setError] = useState('');

  const pay = async () => {
    setStage('opening');
    setError('');
    try {
      const { payment } = await postJson<{ payment: PaymentRequest }>('/api/checkout/pay', { token });
      const result = await payWithRazorpay(payment, token, () => setStage('confirming'));
      if (result === 'paid') {
        // Stay on the confirming message: this button unmounts once the page re-renders as paid.
        router.refresh();
        return;
      }
      setStage('idle');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment failed.');
      setStage('idle');
      router.refresh();
    }
  };

  if (stage === 'confirming') {
    return (
      <p role="status" aria-live="polite" className="text-sm font-medium text-[var(--brand-magenta)] animate-pulse">
        Payment received — confirming your order…
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={pay}
        disabled={stage !== 'idle'}
        className="bg-[var(--brand-magenta)] text-white px-8 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold disabled:opacity-60 cursor-pointer"
      >
        {stage === 'opening' ? 'Opening payment…' : 'Pay now'}
      </button>
      {error && <p role="alert" className="text-sm text-[var(--brand-magenta-deep)]">{error}</p>}
    </div>
  );
}
