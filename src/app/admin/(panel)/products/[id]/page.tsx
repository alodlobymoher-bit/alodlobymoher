import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DeleteButton } from '@/components/admin/forms';
import { ProductForm } from '@/components/admin/ProductForm';
import { ghostButtonClass, PageHeader } from '@/components/admin/ui';
import type { ProductValues } from '@/components/admin/product-values';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [product, categories, others] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } }, variants: { orderBy: { sortOrder: 'asc' } } },
    }),
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    db.product.findMany({ where: { status: 'ACTIVE', id: { not: id } }, orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);
  if (!product) notFound();

  const initial: ProductValues = {
    title: product.title,
    slug: product.slug,
    subtitle: product.subtitle,
    description: product.description,
    categoryId: product.categoryId,
    collectionTags: product.collectionTags.join(', '),
    occasionTags: product.occasionTags.join(', '),
    badge: product.badge ?? '',
    priceInr: String(product.priceInr),
    compareAtInr: product.compareAtInr ? String(product.compareAtInr) : '',
    isFeatured: product.isFeatured,
    isSpotlight: product.isSpotlight,
    rating: String(product.rating),
    reviewCount: String(product.reviewCount),
    material: product.material,
    craftsmanship: product.craftsmanship,
    care: product.care,
    dimensionsOrFit: product.dimensionsOrFit,
    pairWithIds: product.pairWithIds,
    status: product.status,
    images: product.images.map(({ url, publicId, alt }) => ({ url, publicId, alt })),
    variants: product.variants.map((v) => ({
      key: v.id,
      id: v.id,
      sku: v.sku,
      label: v.label,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size ?? '',
      priceInr: String(v.priceInr),
      compareAtInr: v.compareAtInr ? String(v.compareAtInr) : '',
      stockCount: String(v.stockCount),
      originalStock: v.stockCount,
      isDefault: v.isDefault,
    })),
  };

  return (
    <>
      <PageHeader title={product.title}>
        {product.status === 'ACTIVE' && <Link className={ghostButtonClass} href={`/product/${product.slug}`} target="_blank">View in store</Link>}
        <DeleteButton
          url={`/api/admin/products/${id}`}
          redirectTo="/admin/products"
          label="Delete"
          confirmText="Delete this product? If it has been ordered it is archived instead."
        />
      </PageHeader>
      <ProductForm key={product.updatedAt.toISOString()} id={id} initial={initial} categories={categories} others={others} />
    </>
  );
}
