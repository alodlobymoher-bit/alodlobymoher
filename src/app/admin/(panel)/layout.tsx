import { AdminNav } from '@/components/admin/AdminNav';
import { requireAdminPage } from '@/lib/server/auth';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <div className="md:flex">
      <AdminNav email={admin.email} />
      <main className="flex-1 min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
