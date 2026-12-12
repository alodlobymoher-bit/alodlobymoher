import 'server-only';
import { getCatalog } from '@/lib/server/catalog';
import type { CategoryInfo, CategorySlug, Product } from '@/types/store';

export async function getCategories(): Promise<CategoryInfo[]> {
  return (await getCatalog()).categories;
}

export async function getProducts(filters: { category?: CategorySlug | 'all' } = {}): Promise<Product[]> {
  const { products } = await getCatalog();
  const list =
    filters.category && filters.category !== 'all'
      ? products.filter((p) => p.categorySlug === filters.category)
      : [...products];
  return list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getCatalog()).products.find((p) => p.slug === slug) ?? null;
}

export async function getPairedProducts(product: Product): Promise<Product[]> {
  const { products } = await getCatalog();
  return product.pairWithIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
}
