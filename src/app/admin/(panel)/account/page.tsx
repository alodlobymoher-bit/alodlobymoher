import { PasswordForm } from '@/components/admin/forms';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';

export default async function AccountPage() {
  const admin = await requireAdminPage();
  return (
    <>
      <PageHeader title="Account" />
      <Card title={`Change password for ${admin.email}`} className="max-w-md">
        <PasswordForm />
      </Card>
    </>
  );
}
