import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderActions } from '@/components/admin/OrderActions';
import { Badge, Card, formatDate, PageHeader, rupees, Table } from '@/components/admin/ui';
import { ORDER_TRANSITIONS } from '@/lib/order-status';
import { formatOrderNumber } from '@/lib/pricing';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, events: { orderBy: { createdAt: 'desc' } }, customer: true },
  });
  if (!order) notFound();

  return (
    <>
      <PageHeader title={`Order ${formatOrderNumber(order.seq)}`}>
        <Badge value={order.status} />
        <Badge value={order.paymentStatus} />
      </PageHeader>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Table head={['Item', 'SKU', 'Price', 'Qty', 'Total']}>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.title}<span className="block text-xs text-neutral-500">{item.variantLabel}</span></td>
                <td className="text-neutral-500">{item.sku}</td>
                <td>{rupees(item.unitPriceInr)}</td>
                <td>{item.quantity}</td>
                <td>{rupees(item.lineTotalInr)}</td>
              </tr>
            ))}
          </Table>
          <Card>
            <dl className="space-y-1 max-w-xs ml-auto">
              <Row label="Subtotal" value={rupees(order.subtotalInr)} />
              {order.discountInr > 0 && <Row label={`Discount (${order.couponCode})`} value={`−${rupees(order.discountInr)}`} />}
              <Row label="Shipping" value={order.shippingInr ? rupees(order.shippingInr) : 'Free'} />
              <Row label="Total" value={rupees(order.totalInr)} bold />
            </dl>
          </Card>
          <Card title="Manage order">
            <OrderActions
              key={order.updatedAt.toISOString()}
              id={order.id}
              nextStatuses={ORDER_TRANSITIONS[order.status]}
              paymentStatus={order.paymentStatus}
              courier={order.courier}
              trackingNumber={order.trackingNumber}
              adminNotes={order.adminNotes}
            />
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Customer">
            <Link href={`/admin/customers/${order.customerId}`} prefetch={false} className="font-medium hover:underline">{order.customer.name}</Link>
            <p className="text-neutral-600 break-all">{order.email}</p>
          </Card>
          <Card title="Ship to">
            <address className="not-italic text-neutral-700">
              {order.shipName}<br />
              {order.shipLine1}<br />
              {order.shipLine2 && <>{order.shipLine2}<br /></>}
              {order.shipCity}, {order.shipState} {order.shipPincode}<br />
              {order.shipPhone}
            </address>
          </Card>
          <Card title="Extras">
            <p>Signature bag: {order.includeSignatureBag ? 'Yes' : 'No'}</p>
            {order.giftNote && <p className="mt-2 whitespace-pre-wrap">Gift note: “{order.giftNote}”</p>}
            <p className="mt-2">Payment: {order.paymentMethod === 'ONLINE' ? 'Razorpay' : 'Arranged manually'}</p>
            {order.razorpayPaymentId && <p className="break-all text-neutral-500">{order.razorpayPaymentId}</p>}
          </Card>
          <Card title="Timeline">
            <ul className="space-y-3">
              {order.events.map((e) => (
                <li key={e.id}>
                  <p>{e.message}</p>
                  <p className="text-xs text-neutral-500">{formatDate(e.createdAt)} · {e.actor}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-semibold border-t border-neutral-200 pt-2' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
