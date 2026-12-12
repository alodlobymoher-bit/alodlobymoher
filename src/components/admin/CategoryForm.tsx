'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from './api';
import { Field, Status, useAction } from './forms';
import { slugify } from './slugify';
import { buttonClass, ghostButtonClass, inputClass } from './ui';
import { discardUpload, uploadImage } from './upload';

export interface CategoryValues {
  name: string;
  slug: string;
  kicker: string;
  headline: string;
  description: string;
  heroImage: string;
  heroImageId: string | null;
  countNoun: string;
  sortOrder: number;
  isActive: boolean;
}

export function CategoryForm({ id, initial }: { id?: string; initial: CategoryValues }) {
  const router = useRouter();
  const action = useAction();
  const [values, setValues] = useState(initial);
  const set = <K extends keyof CategoryValues>(key: K, value: CategoryValues[K]) => setValues((v) => ({ ...v, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    action.run(async () => {
      await api(id ? `/api/admin/categories/${id}` : '/api/admin/categories', id ? 'PATCH' : 'POST', values);
      router.push('/admin/categories');
      router.refresh();
    });
  };

  const pick = (file?: File) => {
    if (!file) return;
    action.run(async () => {
      const image = await uploadImage(file);
      setValues((v) => ({ ...v, heroImage: image.url, heroImageId: image.publicId }));
    });
  };

  const removeImage = () => {
    discardUpload({ url: values.heroImage, publicId: values.heroImageId });
    setValues((v) => ({ ...v, heroImage: '', heroImageId: null }));
  };

  return (
    <form onSubmit={submit} className="bg-white border border-neutral-200 p-5 grid sm:grid-cols-2 gap-4 max-w-3xl">
      <Field label="Name">
        <input className={inputClass} value={values.name} required onChange={(e) => setValues((v) => ({ ...v, name: e.target.value, slug: id ? v.slug : slugify(e.target.value) }))} />
      </Field>
      <Field label="URL slug"><input className={inputClass} value={values.slug} required onChange={(e) => set('slug', e.target.value)} /></Field>
      <Field label="Kicker (small heading)"><input className={inputClass} value={values.kicker} onChange={(e) => set('kicker', e.target.value)} /></Field>
      <Field label="Headline"><input className={inputClass} value={values.headline} onChange={(e) => set('headline', e.target.value)} /></Field>
      <Field label="Description" className="sm:col-span-2"><textarea className={inputClass} rows={3} value={values.description} onChange={(e) => set('description', e.target.value)} /></Field>
      <Field label="Count label (e.g. Signature Pieces)"><input className={inputClass} value={values.countNoun} onChange={(e) => set('countNoun', e.target.value)} /></Field>
      <Field label="Display order"><input className={inputClass} type="number" min={0} value={values.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} /></Field>
      <div className="sm:col-span-2 space-y-2">
        <span className="text-xs font-medium text-neutral-600">Cover image</span>
        <div className="flex items-center gap-3">
          {values.heroImage && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={values.heroImage} alt="" className="w-20 h-24 object-cover bg-neutral-100" />
              <button type="button" className={ghostButtonClass} onClick={removeImage}>Remove</button>
            </>
          )}
          <input type="file" accept="image/*" disabled={action.busy} onChange={(e) => pick(e.target.files?.[0])} />
        </div>
      </div>
      <label className="flex items-center gap-2 sm:col-span-2">
        <input type="checkbox" checked={values.isActive} onChange={(e) => set('isActive', e.target.checked)} />
        Visible in the store
      </label>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button className={buttonClass} disabled={action.busy}>{action.busy ? 'Working…' : 'Save category'}</button>
        <Status {...action} />
      </div>
    </form>
  );
}
