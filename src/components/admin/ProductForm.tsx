'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from './api';
import { Field, Status, useAction } from './forms';
import { slugify } from './slugify';
import { buttonClass, Card, dangerButtonClass, ghostButtonClass, inputClass } from './ui';
import { discardUpload, uploadImage } from './upload';
import { blankVariant, type ProductValues, type VariantValues } from './product-values';

const BADGES = ['NEW DROP', 'BESTSELLER', 'LIMITED', 'SIGNATURE', 'ANTI-TARNISH'];
const splitTags = (value: string) => value.split(',').map((t) => t.trim()).filter(Boolean);
const optional = (value: string) => (value === '' ? null : Number(value));

interface Props {
  id?: string;
  initial: ProductValues;
  categories: { id: string; name: string }[];
  others: { id: string; title: string }[];
}

export function ProductForm({ id, initial, categories, others }: Props) {
  const router = useRouter();
  const action = useAction();
  const [values, setValues] = useState(initial);
  const set = <K extends keyof ProductValues>(key: K, value: ProductValues[K]) => setValues((v) => ({ ...v, [key]: value }));
  const setVariant = (key: string, patch: Partial<VariantValues>) =>
    setValues((v) => ({ ...v, variants: v.variants.map((x) => (x.key === key ? { ...x, ...patch } : x)) }));

  const text = (key: 'subtitle' | 'material' | 'craftsmanship' | 'care' | 'dimensionsOrFit' | 'collectionTags' | 'occasionTags', label: string) => (
    <Field label={label}>
      <input className={inputClass} value={values[key]} onChange={(e) => set(key, e.target.value)} />
    </Field>
  );
  const number = (key: 'priceInr' | 'compareAtInr' | 'rating' | 'reviewCount', label: string, step = '1', required = false) => (
    <Field label={label}>
      <input className={inputClass} type="number" min={0} step={step} required={required} value={values[key]} onChange={(e) => set(key, e.target.value)} />
    </Field>
  );

  const addImages = (files: FileList | null) => {
    if (!files?.length) return;
    const chosen = Array.from(files).slice(0, 8 - values.images.length);
    action.run(async () => {
      for (const file of chosen) {
        const image = await uploadImage(file);
        setValues((v) => ({ ...v, images: [...v.images, image] }));
      }
    });
  };

  const removeImage = (index: number) => {
    discardUpload(values.images[index]);
    set('images', values.images.filter((_, i) => i !== index));
  };

  const makeCover = (index: number) =>
    set('images', [values.images[index], ...values.images.filter((_, i) => i !== index)]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...values,
      collectionTags: splitTags(values.collectionTags),
      occasionTags: splitTags(values.occasionTags),
      badge: values.badge || null,
      priceInr: Number(values.priceInr),
      compareAtInr: optional(values.compareAtInr),
      rating: Number(values.rating || 0),
      reviewCount: Number(values.reviewCount || 0),
      variants: values.variants.map(({ key: _key, ...v }) => ({
        ...v,
        size: v.size || null,
        priceInr: Number(v.priceInr || values.priceInr),
        compareAtInr: optional(v.compareAtInr),
        stockCount: Number(v.stockCount || 0),
      })),
    };
    action.run(async () => {
      await api(id ? `/api/admin/products/${id}` : '/api/admin/products', id ? 'PATCH' : 'POST', body);
      router.push('/admin/products');
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5 max-w-5xl">
      <Card title="Details">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title">
            <input className={inputClass} required value={values.title} onChange={(e) => setValues((v) => ({ ...v, title: e.target.value, slug: id ? v.slug : slugify(e.target.value) }))} />
          </Field>
          <Field label="URL slug"><input className={inputClass} required value={values.slug} onChange={(e) => set('slug', e.target.value)} /></Field>
          {text('subtitle', 'Subtitle')}
          <Field label="Category">
            <select className={inputClass} required value={values.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              <option value="">Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Description" className="sm:col-span-2"><textarea className={inputClass} rows={4} value={values.description} onChange={(e) => set('description', e.target.value)} /></Field>
        </div>
      </Card>

      <Card title="Images (first one is the cover)">
        <div className="flex flex-wrap gap-3 mb-3">
          {values.images.map((image, index) => (
            <div key={image.url} className="w-28 space-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.alt} className="w-28 h-36 object-cover bg-neutral-100" />
              <div className="flex justify-between text-xs">
                {index === 0 ? <span className="text-neutral-500">Cover</span> : <button type="button" className="underline cursor-pointer" onClick={() => makeCover(index)}>Make cover</button>}
                <button type="button" className="text-red-700 underline cursor-pointer" onClick={() => removeImage(index)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" multiple disabled={action.busy || values.images.length >= 8} onChange={(e) => { addImages(e.target.files); e.target.value = ''; }} />
      </Card>

      <Card title="Pricing and visibility">
        <div className="grid sm:grid-cols-3 gap-4">
          {number('priceInr', 'Price (₹)', '1', true)}
          {number('compareAtInr', 'Compare-at price (₹)')}
          <Field label="Status">
            <select className={inputClass} value={values.status} onChange={(e) => set('status', e.target.value)}>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="ARCHIVED">Archived (hidden)</option>
            </select>
          </Field>
          <Field label="Badge">
            <select className={inputClass} value={values.badge} onChange={(e) => set('badge', e.target.value)}>
              <option value="">None</option>
              {BADGES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          {number('rating', 'Rating shown (0–5)', '0.01')}
          {number('reviewCount', 'Review count shown')}
          <label className="flex items-center gap-2"><input type="checkbox" checked={values.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} />Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={values.isSpotlight} onChange={(e) => set('isSpotlight', e.target.checked)} />Spotlight (only one product)</label>
        </div>
      </Card>

      <Card title="Variants and stock">
        <div className="space-y-3">
          {values.variants.map((v) => (
            <div key={v.key} className="grid grid-cols-2 sm:grid-cols-4 gap-2 border border-neutral-200 p-3">
              <Field label="SKU"><input className={inputClass} required value={v.sku} onChange={(e) => setVariant(v.key, { sku: e.target.value })} /></Field>
              <Field label="Label"><input className={inputClass} required value={v.label} onChange={(e) => setVariant(v.key, { label: e.target.value })} /></Field>
              <Field label="Colour"><input className={inputClass} value={v.colorName} onChange={(e) => setVariant(v.key, { colorName: e.target.value })} /></Field>
              <Field label="Swatch"><input className={`${inputClass} h-[38px] p-1`} type="color" value={v.colorHex} onChange={(e) => setVariant(v.key, { colorHex: e.target.value })} /></Field>
              <Field label="Size (optional)"><input className={inputClass} value={v.size} onChange={(e) => setVariant(v.key, { size: e.target.value })} /></Field>
              <Field label="Price (₹, blank = product)"><input className={inputClass} type="number" min={1} value={v.priceInr} onChange={(e) => setVariant(v.key, { priceInr: e.target.value })} /></Field>
              <Field label="Compare-at (₹)"><input className={inputClass} type="number" min={1} value={v.compareAtInr} onChange={(e) => setVariant(v.key, { compareAtInr: e.target.value })} /></Field>
              <Field label="Stock"><input className={inputClass} type="number" min={0} required value={v.stockCount} onChange={(e) => setVariant(v.key, { stockCount: e.target.value })} /></Field>
              <label className="flex items-center gap-2"><input type="radio" name="default-variant" checked={v.isDefault} onChange={() => set('variants', values.variants.map((x) => ({ ...x, isDefault: x.key === v.key })))} />Default</label>
              {values.variants.length > 1 && (
                <button type="button" className={`${dangerButtonClass} sm:col-start-4`} onClick={() => set('variants', values.variants.filter((x) => x.key !== v.key))}>Remove variant</button>
              )}
            </div>
          ))}
          <button type="button" className={ghostButtonClass} onClick={() => set('variants', [...values.variants, blankVariant()])}>Add variant</button>
        </div>
      </Card>

      <Card title="Story and discovery">
        <div className="grid sm:grid-cols-2 gap-4">
          {text('material', 'Material')}
          {text('craftsmanship', 'Craftsmanship')}
          {text('care', 'Care')}
          {text('dimensionsOrFit', 'Dimensions or fit')}
          {text('collectionTags', 'Collection tags (comma separated)')}
          {text('occasionTags', 'Occasion tags (comma separated)')}
          <Field label="Pairs with (up to 4; Ctrl/Cmd-click for several)" className="sm:col-span-2">
            <select multiple className={`${inputClass} h-36`} value={values.pairWithIds} onChange={(e) => set('pairWithIds', Array.from(e.target.selectedOptions, (o) => o.value).slice(0, 4))}>
              {others.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <button className={buttonClass} disabled={action.busy}>{action.busy ? 'Working…' : 'Save product'}</button>
        <Status {...action} />
      </div>
    </form>
  );
}
