'use client';

import { useRouter } from 'next/navigation';
import { api } from './api';
import { Field, Status, useAction } from './forms';
import { buttonClass, dangerButtonClass, ghostButtonClass, inputClass } from './ui';

interface Props {
  id: string;
  nextStatuses: string[];
  paymentStatus: string;
  courier: string;
  trackingNumber: string;
  adminNotes: string;
}

const LABELS: Record<string, string> = {
  CONFIRMED: 'Confirm order',
  PROCESSING: 'Start processing',
  SHIPPED: 'Mark shipped',
  DELIVERED: 'Mark delivered',
  RETURNED: 'Mark returned',
  CANCELLED: 'Cancel order',
};

export function OrderActions({ id, nextStatuses, paymentStatus, courier, trackingNumber, adminNotes }: Props) {
  const router = useRouter();
  const action = useAction();
  const update = (body: Record<string, string>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    action.run(async () => {
      await api(`/api/admin/orders/${id}`, 'PATCH', body);
      router.refresh();
    }, 'Order updated.');
  };

  const saveDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    update(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((status) => {
          const risky = status === 'CANCELLED' || status === 'RETURNED';
          return (
            <button
              key={status}
              type="button"
              disabled={action.busy}
              className={risky ? dangerButtonClass : buttonClass}
              onClick={() => update({ status }, risky ? `${LABELS[status]}? Stock goes back to inventory.` : undefined)}
            >
              {LABELS[status]}
            </button>
          );
        })}
        {paymentStatus === 'UNPAID' && (
          <button type="button" disabled={action.busy} className={ghostButtonClass} onClick={() => update({ paymentStatus: 'PAID' }, 'Record that payment was received?')}>
            Mark as paid
          </button>
        )}
        {paymentStatus === 'PAID' && (
          <button
            type="button"
            disabled={action.busy}
            className={ghostButtonClass}
            onClick={() => update({ paymentStatus: 'REFUNDED' }, 'This only records the refund. Send the money from your Razorpay dashboard or bank. Continue?')}
          >
            Mark as refunded
          </button>
        )}
      </div>

      <form onSubmit={saveDetails} className="grid sm:grid-cols-2 gap-3">
        <Field label="Courier"><input className={inputClass} name="courier" defaultValue={courier} /></Field>
        <Field label="Tracking number"><input className={inputClass} name="trackingNumber" defaultValue={trackingNumber} /></Field>
        <Field label="Private notes" className="sm:col-span-2"><textarea className={inputClass} name="adminNotes" rows={3} defaultValue={adminNotes} /></Field>
        <div><button className={ghostButtonClass} disabled={action.busy}>Save details</button></div>
      </form>
      <p className="text-xs text-neutral-500">Save tracking details before marking as shipped, so the customer email includes them.</p>
      <Status {...action} />
    </div>
  );
}
