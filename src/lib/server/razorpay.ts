import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

export function razorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret, webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || null };
}

function matches(payload: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('hex'));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const cfg = razorpayConfig();
  return !!cfg && matches(`${orderId}|${paymentId}`, signature, cfg.keySecret);
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = razorpayConfig()?.webhookSecret;
  return !!secret && matches(rawBody, signature, secret);
}

export async function createRazorpayOrder(amountInr: number, receipt: string): Promise<string> {
  const cfg = razorpayConfig();
  if (!cfg) throw new Error('Razorpay is not configured');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      authorization: `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64')}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ amount: amountInr * 100, currency: 'INR', receipt, payment_capture: 1 }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { id: string }).id;
}
