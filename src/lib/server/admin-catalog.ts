import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { destroyImage } from './cloudinary';
import { db } from './db';
import { ApiError } from './http';
import type { ProductInput } from './validation';

/** Regenerates storefront pages on their next visit. */
export function refreshStorefront() {
  revalidateTag('catalog');
  revalidatePath('/', 'layout');
}

/** Deletes Cloudinary assets that nothing refers to any more, including past orders. */
export async function removeUnusedImages(images: { url: string; publicId: string | null }[]) {
  for (const { url, publicId } of images) {
    if (!publicId) continue;
    const used =
      (await db.productImage.count({ where: { publicId } })) +
      (await db.category.count({ where: { heroImageId: publicId } })) +
      (await db.orderItem.count({ where: { imageUrl: url } }));
    if (!used) await destroyImage(publicId);
  }
}

export async function saveProduct(input: ProductInput, id?: string): Promise<string> {
  const { images, variants, ...fields } = input;
  const defaultIndex = Math.max(0, variants.findIndex((v) => v.isDefault));
  const imageRows = images.map((image, index) => ({ ...image, sortOrder: index, isPrimary: index === 0 }));
  const variantData = (v: ProductInput['variants'][number], index: number) => ({
    sku: v.sku,
    label: v.label,
    colorName: v.colorName,
    colorHex: v.colorHex,
    size: v.size || null,
    priceInr: v.priceInr,
    compareAtInr: v.compareAtInr,
    isDefault: index === defaultIndex,
    sortOrder: index,
  });

  const category = await db.category.findUnique({ where: { id: fields.categoryId } });
  if (!category) throw new ApiError(400, 'Choose a category.');

  const { productId, removed } = await db.$transaction(
    async (tx) => {
      if (fields.isSpotlight) await tx.product.updateMany({ data: { isSpotlight: false } });

      if (!id) {
        const created = await tx.product.create({
          data: {
            ...fields,
            images: { create: imageRows },
            variants: { create: variants.map((v, i) => ({ ...variantData(v, i), stockCount: v.stockCount })) },
          },
        });
        return { productId: created.id, removed: [] };
      }

      const current = await tx.product.findUnique({ where: { id }, include: { images: true, variants: true } });
      if (!current) throw new ApiError(404, 'Product not found.');
      await tx.product.update({ where: { id }, data: fields });

      const kept = new Set(variants.flatMap((v) => (v.id ? [v.id] : [])));
      await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: [...kept] } } });

      for (const [index, v] of variants.entries()) {
        const existing = current.variants.find((c) => c.id === v.id);
        if (!existing) {
          await tx.productVariant.create({
            data: { ...variantData(v, index), stockCount: v.stockCount, productId: id },
          });
          continue;
        }
        await tx.productVariant.update({ where: { id: existing.id }, data: variantData(v, index) });
        // Apply stock as a change, so units sold while the form was open stay sold.
        const delta = v.stockCount - (v.originalStock ?? existing.stockCount);
        if (delta) {
          await tx.$executeRaw`UPDATE "ProductVariant" SET "stockCount" = GREATEST(0, "stockCount" + ${delta}::int) WHERE "id" = ${existing.id}`;
        }
      }

      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({ data: imageRows.map((image) => ({ ...image, productId: id })) });
      const removedImages = current.images.filter((old) => !images.some((i) => i.url === old.url));
      return { productId: id, removed: removedImages };
    },
    { maxWait: 10_000, timeout: 30_000 }
  );

  await removeUnusedImages(removed);
  refreshStorefront();
  return productId;
}

/** Products that have been ordered are archived so order history stays intact. */
export async function deleteProduct(id: string): Promise<'deleted' | 'archived'> {
  const product = await db.product.findUnique({
    where: { id },
    include: { images: true, _count: { select: { orderItems: true } } },
  });
  if (!product) throw new ApiError(404, 'Product not found.');
  if (product._count.orderItems) {
    await db.product.update({ where: { id }, data: { status: 'ARCHIVED', isSpotlight: false } });
    refreshStorefront();
    return 'archived';
  }
  await db.product.delete({ where: { id } });
  await removeUnusedImages(product.images);
  refreshStorefront();
  return 'deleted';
}
