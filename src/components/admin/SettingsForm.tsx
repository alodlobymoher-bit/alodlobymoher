'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { StoreSettings } from '@/lib/store-settings';
import { api } from './api';
import { Field, Status, useAction } from './forms';
import { buttonClass, inputClass } from './ui';

export function SettingsForm({ initial }: { initial: StoreSettings }) {
  const router = useRouter();
  const action = useAction();
  const [values, setValues] = useState(initial);
  const set = (key: keyof StoreSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    action.run(async () => {
      await api('/api/admin/settings', 'PATCH', values);
      router.refresh();
    }, 'Saved. The site now shows these details.');
  };

  return (
    <form onSubmit={submit} className="bg-white border border-neutral-200 p-5 grid sm:grid-cols-2 gap-4 max-w-3xl">
      <Field label="Business name (as on PAN / bank account)">
        <input className={inputClass} value={values.businessName} required maxLength={100} onChange={set('businessName')} />
      </Field>
      <Field label="Customer care email">
        <input className={inputClass} type="email" value={values.supportEmail} maxLength={200} onChange={set('supportEmail')} />
      </Field>
      <Field label="Customer care phone">
        <input className={inputClass} type="tel" value={values.supportPhone} maxLength={30} placeholder="+91 98110 24680" onChange={set('supportPhone')} />
      </Field>
      <Field label="WhatsApp number (with country code)">
        <input className={inputClass} inputMode="numeric" value={values.whatsappNumber} maxLength={20} placeholder="919811024680" onChange={set('whatsappNumber')} />
      </Field>
      <Field label="Business address" className="sm:col-span-2">
        <textarea className={inputClass} rows={3} value={values.address} maxLength={300} onChange={set('address')} />
      </Field>
      <Field label="Customer care hours">
        <input className={inputClass} value={values.businessHours} maxLength={100} placeholder="Monday to Saturday, 11 am to 7 pm IST" onChange={set('businessHours')} />
      </Field>
      <Field label="Instagram handle">
        <input className={inputClass} value={values.instagramHandle} maxLength={31} placeholder="alodlo.atelier" onChange={set('instagramHandle')} />
      </Field>
      <Field label="Footer location line">
        <input className={inputClass} value={values.locationLine} maxLength={80} placeholder="New Delhi, India" onChange={set('locationLine')} />
      </Field>
      <Field label="Grievance Officer name (required by e-commerce rules)">
        <input className={inputClass} value={values.grievanceOfficer} maxLength={100} onChange={set('grievanceOfficer')} />
      </Field>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button className={buttonClass} disabled={action.busy}>{action.busy ? 'Saving…' : 'Save settings'}</button>
        <Status {...action} />
      </div>
    </form>
  );
}
