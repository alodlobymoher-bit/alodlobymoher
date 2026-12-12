import Link from 'next/link';
import { Badge, Card, formatDate, PageHeader, rupees, Table } from '@/components/admin/ui';
import { formatOrderNumber, LOW_STOCK_THRESHOLD } from '@/lib/pricing';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const DAYS = 14;
const dayKey = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);

export default async function DashboardPage() {
  await requireAdminPage();
  const since = new Date(Date.now() - 30 * 86_400_000);
  const paid = { paymentStatus: 'PAID' as const };

  const [allTime, month, byStatus, customers, activeProducts, lowStock, recent, daily, top] = await Promise.all([
    db.order.aggregate({ where: paid, _sum: { totalInr: true }, _count: true }),
    db.order.aggregate({ where: { ...paid, paidAt: { gte: since } }, _sum: { totalInr: true }, _count: true }),
    db.order.groupBy({ by: ['status'], _count: true }),
    db.customer.count(),
    db.product.count({ where: { status: 'ACTIVE' } }),
    db.productVariant.findMany({
      where: { stockCount: { lte: LOW_STOCK_THRESHOLD }, product: { status: 'ACTIVE' } },
      include: { product: { select: { id: true, title: true } } },
      orderBy: { stockCount: 'asc' },
      take: 8,
    }),
    db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
    db.order.findMany({
      where: { ...paid, paidAt: { gte: new Date(Date.now() - DAYS * 86_400_000) } },
      select: { paidAt: true, totalInr: true },
    }),
    db.orderItem.groupBy({
      by: ['title'],
      where: { order: paid },
      _sum: { quantity: true, lineTotalInr: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  const count = (status: string) => byStatus.find((s) => s.status === status)?._count ?? 0;
  const totals = new Map<string, number>();
  for (const order of daily) {
    const key = dayKey(order.paidAt!);
    totals.set(key, (totals.get(key) ?? 0) + order.totalInr);
  }
  const chart = Array.from({ length: DAYS }, (_, i) => {
    const key = dayKey(new Date(Date.now() - (DAYS - 1 - i) * 86_400_000));
    return { key, total: totals.get(key) ?? 0 };
  });
  const peak = Math.max(1, ...chart.map((d) => d.total));

  const stats = [
    { label: 'Revenue, last 30 days', value: rupees(month._sum.totalInr ?? 0), hint: `${month._count} paid orders` },
    { label: 'Revenue, all time', value: rupees(allTime._sum.totalInr ?? 0), hint: `${allTime._count} paid orders` },
    { label: 'Needs attention', value: String(count('PENDING') + count('CONFIRMED') + count('PROCESSING')), hint: `${count('PENDING')} pending, ${count('SHIPPED')} in transit` },
    { label: 'Customers', value: String(customers), hint: `${activeProducts} active products` },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-neutral-500 text-xs">{s.label}</p>
            <p className="text-2xl font-semibold mt-1">{s.value}</p>
            <p className="text-neutral-500 text-xs mt-1">{s.hint}</p>
          </Card>
        ))}
      </div>

      <Card title={`Paid sales, last ${DAYS} days`} className="mb-5">
        <div className="flex items-end gap-1 h-36">
          {chart.map((d) => (
            <div key={d.key} title={`${d.key}: ${rupees(d.total)}`} className="flex-1 flex flex-col justify-end items-center gap-1 h-full">
              <div className="w-full bg-[var(--brand-magenta)]" style={{ height: `${(d.total / peak) * 85}%`, minHeight: d.total ? 2 : 0 }} />
              <span className="text-[10px] text-neutral-400">{d.key.slice(8)}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <Card title="Low stock">
          {lowStock.length === 0 && <p className="text-neutral-500">Everything is well stocked.</p>}
          <ul className="divide-y divide-neutral-100">
            {lowStock.map((v) => (
              <li key={v.id} className="py-2 flex justify-between gap-3">
                <Link href={`/admin/products/${v.product.id}`} prefetch={false} className="hover:underline truncate">
                  {v.product.title} · {v.label}
                </Link>
                <span className={`whitespace-nowrap ${v.stockCount === 0 ? 'text-red-700 font-semibold' : 'text-amber-700'}`}>{v.stockCount} left</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Top sellers">
          {top.length === 0 && <p className="text-neutral-500">No paid orders yet.</p>}
          <ul className="divide-y divide-neutral-100">
            {top.map((t) => (
              <li key={t.title} className="py-2 flex justify-between gap-3">
                <span className="truncate">{t.title}</span>
                <span className="text-neutral-500 whitespace-nowrap">{t._sum.quantity} sold · {rupees(t._sum.lineTotalInr ?? 0)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="font-semibold mb-2">Recent orders</h2>
      <Table head={['Order', 'Placed', 'Customer', 'Status', 'Payment', 'Total']} empty={!recent.length}>
        {recent.map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`} prefetch={false} className="font-medium hover:underline">{formatOrderNumber(o.seq)}</Link></td>
            <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
            <td>{o.shipName}</td>
            <td><Badge value={o.status} /></td>
            <td><Badge value={o.paymentStatus} /></td>
            <td>{rupees(o.totalInr)}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
