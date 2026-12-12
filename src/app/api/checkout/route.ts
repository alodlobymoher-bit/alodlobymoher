import { enforceLimit, readBody, route } from '@/lib/server/http';
import { createOrder, paymentRequestFor } from '@/lib/server/orders';
import { checkoutSchema } from '@/lib/server/validation';

export const POST = route({ limit: { name: 'checkout', max: 8, windowSeconds: 600 } }, async (req) => {
  const input = await readBody(req, checkoutSchema);
  await enforceLimit(`checkout-email:${input.email}`, 10, 3600);
  const order = await createOrder(input);

  // The order exists even if the gateway is down; it can be paid from the order page.
  const payment = await paymentRequestFor(order.id).catch(() => null);
  return { token: order.publicToken, payment };
});
