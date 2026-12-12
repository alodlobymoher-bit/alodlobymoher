import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/forms';
import { getAdmin } from '@/lib/server/auth';

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');
  return (
    <div className="min-h-screen grid place-items-center p-4">
      <LoginForm />
    </div>
  );
}
