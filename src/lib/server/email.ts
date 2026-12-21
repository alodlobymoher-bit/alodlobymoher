import 'server-only';
import type { Order, OrderItem } from '@prisma/client';
import { after } from 'next/server';
import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/lib/env';
import { formatOrderNumber } from '@/lib/pricing';
import type { StoreSettings } from '@/lib/store-settings';
import { db } from './db';
import { getStoreSettings } from './settings';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const inr = (value: number) => `₹${new Intl.NumberFormat('en-IN').format(value)}`;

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
const isUndeliverable = (email: string) =>
  /\.(invalid|test|example|localhost)$/i.test(email) || /@example\.(com|net|org)$/i.test(email);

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

const COPY: Record<OrderEmailKind, { subject: string; heading: string; body: string }> = {
  placed: {
    subject: 'We have received your order',
    heading: 'Thank you for your order',
    body: 'We have received your order and reserved your pieces. We will contact you shortly to arrange payment, and start preparing your order as soon as it is confirmed.',
  },
  paid: {
    subject: 'Payment received, your order is confirmed',
    heading: 'Your order is confirmed',
    body: 'We have received your payment and your order is confirmed. We will let you know as soon as it ships.',
  },
  shipped: {
    subject: 'Your order is on its way',
    heading: 'Your order is on its way',
    body: 'Good news: your order has left our atelier and is on its way to you.',
  },
  delivered: {
    subject: 'Your order has been delivered',
    heading: 'Your order has been delivered',
    body: 'Your order has been delivered. We hope you love it. If anything is not right, you can request an exchange within 14 days of delivery.',
  },
  cancelled: {
    subject: 'Your order has been cancelled',
    heading: 'Your order has been cancelled',
    body: 'Your order has been cancelled. If you had already paid, the full amount will be refunded to your original payment method. Your bank may take 5 to 7 business days to show it.',
  },
};

type EmailOrder = Order & { items: OrderItem[] };

/** Builds the subject, HTML and plain-text versions. Every value typed by a customer is escaped. */
export function renderOrderEmail(order: EmailOrder, kind: OrderEmailKind, settings: StoreSettings, siteUrl: string) {
  const copy = COPY[kind];
  const number = formatOrderNumber(order.seq);
  const name = safeName(order.shipName);
  const link = `${siteUrl}/order/${order.publicToken}`;
  const brand = SITE_CONFIG.brandName;
  const e = escapeHtml;

  const totals: [string, string][] = [['Subtotal', inr(order.subtotalInr)]];
  if (order.discountInr) totals.push([`Discount${order.couponCode ? ` (${order.couponCode})` : ''}`, `−${inr(order.discountInr)}`]);
  totals.push(['Shipping', order.shippingInr ? inr(order.shippingInr) : 'Free']);

  const address = [order.shipName, order.shipLine1, order.shipLine2, `${order.shipCity}, ${order.shipState} ${order.shipPincode}`]
    .filter(Boolean)
    .join('\n');
  const tracking = kind === 'shipped' && order.trackingNumber ? { courier: order.courier, number: order.trackingNumber } : null;
  const contact = [settings.supportEmail, settings.supportPhone].filter(Boolean).join(' · ');

  const td = 'padding:8px 0;border-bottom:1px solid #f3d6e4;font-size:14px;';
  const itemRows = order.items
    .map(
      (item) =>
        `<tr><td style="${td}">${e(item.title)}<br><span style="color:#8a7b83;font-size:12px;">${e(item.variantLabel)} × ${item.quantity}</span></td><td style="${td}text-align:right;white-space:nowrap;">${inr(item.lineTotalInr)}</td></tr>`
    )
    .join('');
  const totalRows = totals
    .map(([label, value]) => `<tr><td style="padding:4px 0;font-size:13px;color:#584b52;">${e(label)}</td><td style="padding:4px 0;font-size:13px;text-align:right;color:#584b52;">${value}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(copy.subject)}</title></head>
<body style="margin:0;padding:0;background:#fdecf3;font-family:Arial,Helvetica,sans-serif;color:#140f12;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdecf3;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
<tr><td style="background:#110c0f;padding:20px 28px;border-bottom:4px solid #e6007a;color:#ffffff;font-size:20px;letter-spacing:4px;font-weight:bold;">${e(brand)}</td></tr>
<tr><td style="padding:28px;">
<p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#e6007a;">Order ${number}</p>
<h1 style="margin:0 0 16px;font-size:22px;font-weight:normal;">${e(copy.heading)}</h1>
<p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Hello ${e(name)},</p>
<p style="margin:0 0 20px;font-size:14px;line-height:1.6;">${e(copy.body)}</p>
${tracking ? `<p style="margin:0 0 20px;padding:12px 14px;background:#fff4f8;border-left:3px solid #e6007a;font-size:14px;line-height:1.6;">Courier: <strong>${e(tracking.courier || 'Our courier partner')}</strong><br>Tracking number: <strong>${e(tracking.number)}</strong></p>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">${totalRows}
<tr><td style="padding:8px 0 0;font-size:15px;font-weight:bold;">Total</td><td style="padding:8px 0 0;font-size:15px;font-weight:bold;text-align:right;">${inr(order.totalInr)}</td></tr></table>
${kind === 'cancelled' ? '' : `<p style="margin:20px 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#8a7b83;">Delivering to</p><p style="margin:0 0 20px;font-size:14px;line-height:1.5;">${address.split('\n').map(e).join('<br>')}</p>`}
<p style="margin:24px 0;"><a href="${e(link)}" style="display:inline-block;background:#e6007a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">View your order</a></p>
</td></tr>
<tr><td style="padding:18px 28px;background:#fff4f8;font-size:12px;line-height:1.6;color:#584b52;">Questions? Reply to this email${contact ? ` or reach us at ${e(contact)}` : ''}.<br>${e(settings.businessName || brand)}${settings.address ? `, ${e(settings.address.replace(/\n/g, ', '))}` : ''}</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `${copy.heading} (Order ${number})`,
    '',
    `Hello ${name},`,
    '',
    copy.body,
    tracking ? `\nCourier: ${tracking.courier || 'Our courier partner'}\nTracking number: ${tracking.number}` : '',
    '',
    ...order.items.map((item) => `- ${item.title} (${item.variantLabel}) × ${item.quantity}: ${inr(item.lineTotalInr)}`),
    ...totals.map(([label, value]) => `${label}: ${value}`),
    `Total: ${inr(order.totalInr)}`,
    kind === 'cancelled' ? '' : `\nDelivering to:\n${address}`,
    '',
    `View your order: ${link}`,
    '',
    contact ? `Questions? Reply to this email or reach us at ${contact}.` : 'Questions? Reply to this email.',
  ]
    .filter((line, i, all) => !(line === '' && all[i - 1] === ''))
    .join('\n');

  return { subject: `${copy.subject} (${number})`, html, text };
}

async function sendOrderEmail(orderId: string, kind: OrderEmailKind): Promise<void> {
  const mail = smtp();
  if (!mail) return;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || isUndeliverable(order.email)) return;
  const settings = await getStoreSettings();
  const { subject, html, text } = renderOrderEmail(order, kind, settings, process.env.NEXT_PUBLIC_SITE_URL ?? '');

  await mail.transport.sendMail({
    from: { name: SITE_CONFIG.brandName, address: mail.from },
    ...(settings.supportEmail ? { replyTo: settings.supportEmail } : {}),
    to: order.email,
    subject,
    html,
    text,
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
