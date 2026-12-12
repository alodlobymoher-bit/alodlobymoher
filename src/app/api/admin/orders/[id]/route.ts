import { getAdmin } from '@/lib/server/auth';
import { readBody, route } from '@/lib/server/http';
import { updateOrder } from '@/lib/server/orders';
import { orderUpdateSchema } from '@/lib/server/validation';

export const PATCH = route<{ id: string }>({ admin: true }, async (req, { id }) => {
  const update = await readBody(req, orderUpdateSchema);
  await updateOrder(id, update, (await getAdmin())!.email);
});
