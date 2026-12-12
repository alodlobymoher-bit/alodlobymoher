import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { formatDate, ghostButtonClass, inputClass, PageHeader, PAGE_SIZE, Pagination, readParams, rupees, Table, type SearchParams } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function CustomersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage();
  const { get, page, skip } = await readParams(searchParams);
  const q = get('q');
  const where: Prisma.CustomerWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q } },
        ],
      }
    : {};

  const [customers, total, subscribers] = await Promise.all([
    db.customer.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: PAGE_SIZE, include: { _count: { select: { orders: true } } } }),
    db.customer.count({ where }),
    db.subscriber.count(),
  ]);
  const spend = await db.order.groupBy({
    by: ['customerId'],
    where: { customerId: { in: customers.map((c) => c.id) }, paymentStatus: 'PAID' },
    _sum: { totalInr: true },
  });
  const spent = new Map(spend.map((s) => [s.customerId, s._sum.totalInr ?? 0]));

  return (
    <>
      <PageHeader title="Customers">
        <span className="text-neutral-500">{subscribers} newsletter subscribers</span>
      </PageHeader>
      <form className="flex gap-2 mb-4">
        <input name="q" defaultValue={q} placeholder="Name, email or phone" className={`${inputClass} !w-72`} />
        <button className={ghostButtonClass}>Search</button>
      </form>
      <Table head={['Customer', 'Phone', 'Orders', 'Paid spend', 'Since']} empty={!customers.length}>
        {customers.map((c) => (
          <tr key={c.id}>
            <td>
              <Link href={`/admin/customers/${c.id}`} prefetch={false} className="font-medium hover:underline">{c.name}</Link>
              <span className="block text-xs text-neutral-500">{c.email}</span>
            </td>
            <td>{c.phone}</td>
            <td>{c._count.orders}</td>
            <td>{rupees(spent.get(c.id) ?? 0)}</td>
            <td className="whitespace-nowrap">{formatDate(c.createdAt)}</td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} total={total} params={{ q }} />
    </>
  );
}
