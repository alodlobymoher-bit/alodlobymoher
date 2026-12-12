import 'server-only';
import { after } from 'next/server';
import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/lib/env';
import { formatOrderNumber } from '@/lib/pricing';
import { db } from './db';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Order emails go through Brevo's SMTP relay; off until the login, key and sender are all set. */
function smtp() {
  const { BREVO_SMTP_HOST, BREVO_SMTP_PORT, BREVO_SMTP_LOGIN, BREVO_SMTP_KEY, EMAIL_FROM } = process.env;
  if (!BREVO_SMTP_LOGIN || !BREVO_SMTP_KEY || !EMAIL_FROM) return null;
  return {
    from: EMAIL_FROM,
    transport: nodemailer.createTransport({
      host: BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
      port: Number(BREVO_SMTP_PORT) || 587,
      requireTLS: true,
      auth: { user: BREVO_SMTP_LOGIN, pass: BREVO_SMTP_KEY },
      // Keep a stuck connection from holding a serverless function open.
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    }),
  };
}

/** Reserved domains never deliver, and bounces hurt the sender's reputation. */
const isUndeliverable = (email: string) => /\.(invalid|test|example|localhost)$/i.test(email);

/** The name is typed by whoever checks out, so never let it put a link in our email. */
const safeName = (name: string) => (/[/:@<>]|\.[a-z]{2,}/i.test(name) ? 'there' : name);

/** Brevo's HTTP API needs a separate "xkeysib-" key; only the contact list uses it. */
async function brevoApi(path: string, body: unknown): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;
  const res = await fetch(`https://api.brevo.com/v3/${path}`, {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) console.error(`Brevo ${path} failed: ${res.status} ${await res.text()}`);
}

export type OrderEmailKind = 'placed' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

const SUBJECTS: Record<OrderEmailKind, string> = {
  placed: 'We have received your order',
  paid: 'Payment received, your order is confirmed',
  shipped: 'Your order is on its way',
  delivered: 'Your order has been delivered',
  cancelled: 'Your order has been cancelled',
};

async function sendOrderEmail(orderId: string, kind: OrderEmailKind): Promise<void> {
  const mail = smtp();
  if (!mail) return;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || isUndeliverable(order.email)) return;
  const name = safeName(order.shipName);

  const number = formatOrderNumber(order.seq);
  const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/order/${order.publicToken}`;
  const rows = order.items
    .map(
      (item) =>
        `<li>${escapeHtml(item.title)} (${escapeHtml(item.variantLabel)}) × ${item.quantity}: ₹${item.lineTotalInr}</li>`
    )
    .join('');
  const tracking =
    kind === 'shipped' && order.trackingNumber
      ? `<p>Courier: ${escapeHtml(order.courier)}<br>Tracking: ${escapeHtml(order.trackingNumber)}</p>`
      : '';

  await mail.transport.sendMail({
    from: { name: SITE_CONFIG.brandName, address: mail.from },
    to: order.email,
    subject: `${SUBJECTS[kind]} (${number})`,
    html: `<p>Hello ${escapeHtml(name)},</p><p>${SUBJECTS[kind]}.</p><ul>${rows}</ul><p><strong>Total: ₹${order.totalInr}</strong></p>${tracking}<p><a href="${link}">View your order</a></p>`,
  });
}

/** Runs after the response is sent; a mail failure never fails the request. */
export function queueOrderEmail(orderId: string, kind: OrderEmailKind): void {
  after(async () => {
    try {
      await sendOrderEmail(orderId, kind);
    } catch (error) {
      console.error('Order email failed', error);
    }
  });
}

export function queueNewsletterContact(email: string): void {
  if (isUndeliverable(email)) return;
  after(async () => {
    try {
      await brevoApi('contacts', { email, updateEnabled: true });
    } catch (error) {
      console.error('Brevo contact failed', error);
    }
  });
}
