import { CategoryForm } from '@/components/admin/CategoryForm';
import { PageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';

export default async function NewCategoryPage() {
  await requireAdminPage();
  return (
    <>
      <PageHeader title="Add category" />
      <CategoryForm
        initial={{ name: '', slug: '', kicker: '', headline: '', description: '', heroImage: '', heroImageId: null, countNoun: 'Pieces', sortOrder: 0, isActive: true }}
      />
    </>
  );
}
