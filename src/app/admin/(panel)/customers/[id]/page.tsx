import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CustomerForm, DeleteButton } from '@/components/admin/forms';
import { Badge, Card, formatDate, PageHeader, rupees, Table } from '@/components/admin/ui';
import { formatOrderNumber } from '@/lib/pricing';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const customer = await db.customer.findUnique({
    where: { id },
    include: { orders: { orderBy: { createdAt: 'desc' }, take: 100 } },
  });
  if (!customer) notFound();
  const spent = customer.orders.filter((o) => o.paymentStatus === 'PAID').reduce((sum, o) => sum + o.totalInr, 0);

  return (
    <>
      <PageHeader title={customer.name}>
        {customer.orders.length === 0 && (
          <DeleteButton url={`/api/admin/customers/${id}`} redirectTo="/admin/customers" label="Delete" confirmText="Permanently delete this customer?" />
        )}
      </PageHeader>
      <div className="grid lg:grid-cols-3 gap-5">
        <Card title="Profile">
          <p className="mb-1 break-all">{customer.email}</p>
          <p className="mb-4 text-neutral-500">Since {formatDate(customer.createdAt)} · {rupees(spent)} paid</p>
          <CustomerForm id={id} name={customer.name} phone={customer.phone} notes={customer.notes} />
        </Card>
        <div className="lg:col-span-2">
          <Table head={['Order', 'Placed', 'Status', 'Payment', 'Total']} empty={!customer.orders.length}>
            {customer.orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`} prefetch={false} className="font-medium hover:underline">{formatOrderNumber(o.seq)}</Link></td>
                <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
                <td><Badge value={o.status} /></td>
                <td><Badge value={o.paymentStatus} /></td>
                <td>{rupees(o.totalInr)}</td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </>
  );
}
