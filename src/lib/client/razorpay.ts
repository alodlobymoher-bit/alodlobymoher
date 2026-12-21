import type { PaymentRequest } from '@/lib/server/orders';
import { postJson } from './postJson';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load the payment window.'));
    document.body.appendChild(script);
  });
}

/**
 * Resolves once the payment is verified, or when the customer closes the window.
 * `onConfirming` fires as soon as Razorpay reports success, before our server has checked it,
 * so the page can say the payment went through instead of looking unpaid while it waits.
 */
export async function payWithRazorpay(
  payment: PaymentRequest,
  token: string,
  onConfirming?: () => void
): Promise<'paid' | 'dismissed'> {
  await loadScript();
  return new Promise((resolve, reject) => {
    new window.Razorpay!({
      key: payment.keyId,
      order_id: payment.orderId,
      amount: payment.amount,
      currency: 'INR',
      name: 'ALO DLO',
      prefill: { name: payment.name, email: payment.email, contact: payment.phone },
      theme: { color: '#E6007A' },
      modal: { ondismiss: () => resolve('dismissed') },
      handler: (response: Record<string, string>) => {
        onConfirming?.();
        postJson('/api/checkout/verify', { token, ...response })
          .then(() => resolve('paid'))
          .catch(reject);
      },
    }).open();
  });
}
