import Link from 'next/link';
import { Badge, buttonClass, PageHeader, Table } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function CategoriesPage() {
  await requireAdminPage();
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  });
  return (
    <>
      <PageHeader title="Categories">
        <Link className={buttonClass} href="/admin/categories/new">Add category</Link>
      </PageHeader>
      <Table head={['Name', 'Slug', 'Products', 'Order', 'Visibility']} empty={!categories.length}>
        {categories.map((c) => (
          <tr key={c.id}>
            <td><Link href={`/admin/categories/${c.id}`} prefetch={false} className="font-medium hover:underline">{c.name}</Link></td>
            <td className="text-neutral-500">{c.slug}</td>
            <td>{c._count.products}</td>
            <td>{c.sortOrder}</td>
            <td><Badge value={c.isActive ? 'ACTIVE' : 'DRAFT'} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
