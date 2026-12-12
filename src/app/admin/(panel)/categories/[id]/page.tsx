import { notFound } from 'next/navigation';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { DeleteButton } from '@/components/admin/forms';
import { PageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const category = await db.category.findUnique({ where: { id } });
  if (!category) notFound();
  const { name, slug, kicker, headline, description, heroImage, heroImageId, countNoun, sortOrder, isActive } = category;

  return (
    <>
      <PageHeader title={name}>
        <DeleteButton url={`/api/admin/categories/${id}`} redirectTo="/admin/categories" label="Delete" confirmText="Delete this category?" />
      </PageHeader>
      <CategoryForm
        key={category.updatedAt.toISOString()}
        id={id}
        initial={{ name, slug, kicker, headline, description, heroImage, heroImageId, countNoun, sortOrder, isActive }}
      />
    </>
  );
}
