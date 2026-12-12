import { refreshStorefront, removeUnusedImages } from '@/lib/server/admin-catalog';
import { db } from '@/lib/server/db';
import { ApiError, readBody, route } from '@/lib/server/http';
import { categorySchema } from '@/lib/server/validation';

export const PATCH = route<{ id: string }>({ admin: true }, async (req, { id }) => {
  const data = await readBody(req, categorySchema);
  const previous = await db.category.findUniqueOrThrow({ where: { id } });
  await db.category.update({ where: { id }, data });
  if (previous.heroImage !== data.heroImage) {
    await removeUnusedImages([{ url: previous.heroImage, publicId: previous.heroImageId }]);
  }
  refreshStorefront();
});

export const DELETE = route<{ id: string }>({ admin: true }, async (_req, { id }) => {
  const count = await db.product.count({ where: { categoryId: id } });
  if (count) throw new ApiError(409, `Move or delete its ${count} products first, or hide the category.`);
  const category = await db.category.delete({ where: { id } });
  await removeUnusedImages([{ url: category.heroImage, publicId: category.heroImageId }]);
  refreshStorefront();
});
