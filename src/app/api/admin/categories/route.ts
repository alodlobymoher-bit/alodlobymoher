import { refreshStorefront } from '@/lib/server/admin-catalog';
import { db } from '@/lib/server/db';
import { readBody, route } from '@/lib/server/http';
import { categorySchema } from '@/lib/server/validation';

export const POST = route({ admin: true }, async (req) => {
  const category = await db.category.create({ data: await readBody(req, categorySchema) });
  refreshStorefront();
  return { id: category.id };
});
