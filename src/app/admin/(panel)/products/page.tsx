import Link from 'next/link';
import type { Prisma, ProductStatus } from '@prisma/client';
import { Badge, buttonClass, ghostButtonClass, inputClass, PageHeader, PAGE_SIZE, Pagination, readParams, rupees, Table, type SearchParams } from '@/components/admin/ui';
import { requireAdminPage } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const STATUSES: ProductStatus[] = ['ACTIVE', 'DRAFT', 'ARCHIVED'];

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminPage();
  const { get, page, skip } = await readParams(searchParams);
  const q = get('q');
  const category = get('category');
  const status = STATUSES.find((s) => s === get('status'));

  const where: Prisma.ProductWhereInput = {
    ...(q && {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { variants: { some: { sku: { contains: q, mode: 'insensitive' } } } },
      ],
    }),
    ...(category && { categoryId: category }),
    ...(status && { status }),
  };

  const [products, total, categories] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true, images: { orderBy: { sortOrder: 'asc' }, take: 1 }, variants: { select: { stockCount: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    db.product.count({ where }),
    db.category.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  return (
    <>
      <PageHeader title="Products">
        <Link className={buttonClass} href="/admin/products/new">Add product</Link>
      </PageHeader>
      <form className="flex flex-wrap gap-2 mb-4">
        <input name="q" defaultValue={q} placeholder="Search title or SKU" className={`${inputClass} !w-64`} />
        <select name="category" defaultValue={category} className={`${inputClass} !w-44`}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="status" defaultValue={status ?? ''} className={`${inputClass} !w-40`}>
          <option value="">Any status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className={ghostButtonClass}>Filter</button>
      </form>
      <Table head={['', 'Product', 'Category', 'Price', 'Stock', 'Status']} empty={!products.length}>
        {products.map((p) => {
          const stock = p.variants.reduce((sum, v) => sum + v.stockCount, 0);
          return (
            <tr key={p.id}>
              <td className="w-14">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.images[0] && <img src={thumb(p.images[0].url)} alt="" loading="lazy" className="w-10 h-12 object-cover bg-neutral-100" />}
              </td>
              <td><Link href={`/admin/products/${p.id}`} prefetch={false} className="font-medium hover:underline">{p.title}</Link></td>
              <td>{p.category.name}</td>
              <td>{rupees(p.priceInr)}</td>
              <td className={stock === 0 ? 'text-red-700' : ''}>{stock}</td>
              <td><Badge value={p.status} /></td>
            </tr>
          );
        })}
      </Table>
      <Pagination page={page} total={total} params={{ q, category, status: status ?? '' }} />
    </>
  );
}

function thumb(url: string) {
  return url.includes('res.cloudinary.com') ? url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_96/') : url;
}
