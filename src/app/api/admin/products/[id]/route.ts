import { deleteProduct, saveProduct } from '@/lib/server/admin-catalog';
import { readBody, route } from '@/lib/server/http';
import { productSchema } from '@/lib/server/validation';

export const PATCH = route<{ id: string }>({ admin: true }, async (req, { id }) => {
  return { id: await saveProduct(await readBody(req, productSchema), id) };
});

export const DELETE = route<{ id: string }>({ admin: true }, async (_req, { id }) => {
  return { result: await deleteProduct(id) };
});
