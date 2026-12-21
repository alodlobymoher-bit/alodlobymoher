import { SettingsForm } from '@/components/admin/SettingsForm';
import { PageHeader } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';
import { readStoreSettings } from '@/lib/server/settings';

export default async function SettingsPage() {
  await requireAdminPage();
  return (
    <>
      <PageHeader title="Store settings" />
      <p className="text-sm text-neutral-600 mb-4 max-w-3xl">
        These details appear in the footer, on the Contact and policy pages, and in order emails. Leave a field
        empty to hide it from the site. Changes show on the site straight after you save.
      </p>
      <SettingsForm initial={await readStoreSettings()} />
    </>
  );
}
