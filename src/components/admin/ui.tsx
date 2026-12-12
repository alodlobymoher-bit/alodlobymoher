import Link from 'next/link';

export const inputClass =
  'w-full border border-neutral-300 bg-white px-3 py-2 text-sm focus:outline-none focus:border-[var(--brand-magenta)]';
export const buttonClass =
  'inline-flex items-center justify-center gap-2 bg-neutral-900 text-white px-4 py-2 text-sm font-medium hover:bg-[var(--brand-magenta)] disabled:opacity-50 cursor-pointer';
export const ghostButtonClass =
  'inline-flex items-center justify-center gap-2 border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:border-[var(--brand-magenta)] disabled:opacity-50 cursor-pointer';
export const dangerButtonClass =
  'inline-flex items-center justify-center border border-red-300 bg-white text-red-700 px-3 py-1.5 text-sm hover:bg-red-50 disabled:opacity-50 cursor-pointer';

export const rupees = (value: number) => `₹${new Intl.NumberFormat('en-IN').format(value)}`;

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(date);

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h1 className="font-display text-2xl">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Card({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-white border border-neutral-200 p-4 sm:p-5 ${className}`}>
      {title && <h2 className="font-semibold mb-3">{title}</h2>}
      {children}
    </section>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto bg-white border border-neutral-200">
      <table className="w-full text-left [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-2.5">
        <thead className="text-xs uppercase tracking-wide text-neutral-500 border-b border-neutral-200">
          <tr>
            {head.map((h) => (
              <th key={h} className="font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-10 text-center text-neutral-500">Nothing here yet.</p>}
    </div>
  );
}

const TONES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  UNPAID: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-sky-100 text-sky-800',
  PROCESSING: 'bg-sky-100 text-sky-800',
  SHIPPED: 'bg-violet-100 text-violet-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  ACTIVE: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
  RETURNED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-neutral-200 text-neutral-700',
  DRAFT: 'bg-neutral-200 text-neutral-700',
  ARCHIVED: 'bg-neutral-200 text-neutral-700',
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 text-[11px] font-medium ${TONES[value] ?? 'bg-neutral-100'}`}>
      {value}
    </span>
  );
}

export const PAGE_SIZE = 20;

export function Pagination({ page, total, params }: { page: number; total: number; params: Record<string, string> }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages <= 1) return null;
  const href = (p: number) => `?${new URLSearchParams({ ...params, page: String(p) })}`;
  return (
    <div className="flex items-center justify-between mt-4">
      <span className="text-neutral-500">Page {page} of {pages} · {total} results</span>
      <div className="flex gap-2">
        {page > 1 && <Link className={ghostButtonClass} href={href(page - 1)}>Previous</Link>}
        {page < pages && <Link className={ghostButtonClass} href={href(page + 1)}>Next</Link>}
      </div>
    </div>
  );
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function readParams(searchParams: SearchParams) {
  const raw = await searchParams;
  const get = (key: string) => (typeof raw[key] === 'string' ? (raw[key] as string).slice(0, 80).trim() : '');
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(get('page'))) || 1));
  return { get, page, skip: (page - 1) * PAGE_SIZE };
}
