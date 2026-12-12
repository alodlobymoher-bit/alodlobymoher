import { db } from '@/lib/server/db';
import { ApiError, readBody, route } from '@/lib/server/http';
import { customerUpdateSchema } from '@/lib/server/validation';

export const PATCH = route<{ id: string }>({ admin: true }, async (req, { id }) => {
  await db.customer.update({ where: { id }, data: await readBody(req, customerUpdateSchema) });
});

export const DELETE = route<{ id: string }>({ admin: true }, async (_req, { id }) => {
  if (await db.order.count({ where: { customerId: id } })) {
    throw new ApiError(409, 'Customers with orders are kept for your sales records.');
  }
  await db.customer.delete({ where: { id } });
});
