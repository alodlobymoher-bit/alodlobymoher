import Link from 'next/link';
import type { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { Badge, formatDate, ghostButtonClass, inputClass, PageHeader, PAGE_SIZE, Pagination, readParams, rupees, Table, type SearchParams } from '@/components/admin/ui';
import { ORDER_TRANSITIONS } from '@/lib/order-status';
import { formatOrderNumber } from '@/lib/pricing';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const STATUSES = Object.keys(ORDER_TRANSITIONS) as OrderStatus[];
const PAYMENTS: PaymentStatus[] = ['UNPAID', 'PAID', 'REFUNDED'];

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage();
  const { get, page, skip } = await readParams(searchParams);
  const q = get('q');
  const status = STATUSES.find((s) => s === get('status'));
  const payment = PAYMENTS.find((s) => s === get('payment'));
  const numberMatch = /^(?:ad-?)?(\d{6,9})$/i.exec(q);

  const where: Prisma.OrderWhereInput = {
    ...(status && { status }),
    ...(payment && { paymentStatus: payment }),
    ...(q && {
      OR: [
        ...(numberMatch ? [{ seq: Number(numberMatch[1]) - 100000 }] : []),
        { email: { contains: q, mode: 'insensitive' as const } },
        { shipName: { contains: q, mode: 'insensitive' as const } },
        { shipPhone: { contains: q } },
      ],
    }),
  };

  const [orders, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: PAGE_SIZE, include: { _count: { select: { items: true } } } }),
    db.order.count({ where }),
  ]);

  return (
    <>
      <PageHeader title="Orders" />
      <form className="flex flex-wrap gap-2 mb-4">
        <input name="q" defaultValue={q} placeholder="Order no., name, email or phone" className={`${inputClass} !w-72`} />
        <select name="status" defaultValue={status ?? ''} className={`${inputClass} !w-44`}>
          <option value="">Any status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="payment" defaultValue={payment ?? ''} className={`${inputClass} !w-40`}>
          <option value="">Any payment</option>
          {PAYMENTS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className={ghostButtonClass}>Filter</button>
      </form>
      <Table head={['Order', 'Placed', 'Customer', 'Items', 'Status', 'Payment', 'Total']} empty={!orders.length}>
        {orders.map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`} prefetch={false} className="font-medium hover:underline">{formatOrderNumber(o.seq)}</Link></td>
            <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
            <td>{o.shipName}<span className="block text-xs text-neutral-500">{o.email}</span></td>
            <td>{o._count.items}</td>
            <td><Badge value={o.status} /></td>
            <td><Badge value={o.paymentStatus} /></td>
            <td>{rupees(o.totalInr)}</td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} total={total} params={{ q, status: status ?? '', payment: payment ?? '' }} />
    </>
  );
}
