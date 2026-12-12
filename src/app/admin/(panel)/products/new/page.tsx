import { ProductForm } from '@/components/admin/ProductForm';
import { PageHeader } from '@/components/admin/ui';
import { blankVariant, type ProductValues } from '@/components/admin/product-values';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function NewProductPage() {
  await requireAdminPage();
  const [categories, others] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    db.product.findMany({ where: { status: 'ACTIVE' }, orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);

  const initial: ProductValues = {
    title: '', slug: '', subtitle: '', description: '', categoryId: '', collectionTags: '', occasionTags: '',
    badge: '', priceInr: '', compareAtInr: '', isFeatured: false, isSpotlight: false, rating: '0', reviewCount: '0',
    material: '', craftsmanship: '', care: '', dimensionsOrFit: '', pairWithIds: [], status: 'ACTIVE',
    images: [], variants: [{ ...blankVariant(true), key: 'first' }],
  };

  return (
    <>
      <PageHeader title="Add product" />
      <ProductForm initial={initial} categories={categories} others={others} />
    </>
  );
}
