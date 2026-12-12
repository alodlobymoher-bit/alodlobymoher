import { db } from '@/lib/server/db';
import { ApiError, readBody, route } from '@/lib/server/http';
import { markPaid } from '@/lib/server/orders';
import { verifyCheckoutSignature } from '@/lib/server/razorpay';
import { verifyPaymentSchema } from '@/lib/server/validation';

export const POST = route({ limit: { name: 'verify', max: 20, windowSeconds: 600 } }, async (req) => {
  const body = await readBody(req, verifyPaymentSchema);
  if (!verifyCheckoutSignature(body.razorpay_order_id, body.razorpay_payment_id, body.razorpay_signature)) {
    throw new ApiError(400, 'Payment could not be verified.');
  }
  const order = await db.order.findUnique({ where: { publicToken: body.token } });
  if (!order || order.razorpayOrderId !== body.razorpay_order_id) throw new ApiError(404, 'Order not found.');
  await markPaid(order.id, body.razorpay_payment_id, 'razorpay');
});
