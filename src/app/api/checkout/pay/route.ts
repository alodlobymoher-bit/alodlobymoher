import { z } from 'zod';
import { db } from '@/lib/server/db';
import { ApiError, readBody, route } from '@/lib/server/http';
import { paymentRequestFor, releaseExpiredOrders } from '@/lib/server/orders';

export const POST = route({ limit: { name: 'pay', max: 10, windowSeconds: 600 } }, async (req) => {
  const { token } = await readBody(req, z.object({ token: z.string().min(1).max(80) }));
  await releaseExpiredOrders();
  const order = await db.order.findUnique({ where: { publicToken: token }, select: { id: true } });
  if (!order) throw new ApiError(404, 'Order not found.');
  const payment = await paymentRequestFor(order.id);
  if (!payment) throw new ApiError(409, 'This order can no longer be paid online.');
  return { payment };
});
