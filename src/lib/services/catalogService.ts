import { isUiPreviewEnabled } from '@/lib/env';
import { CATEGORY_FIXTURES, PRODUCT_FIXTURES } from '@/lib/fixtures/catalog';
import type { CategoryInfo, CategorySlug, Product } from '@/types/store';

export interface ProductFilterParams {
  category?: CategorySlug | 'all';
  search?: string;
  collection?: string;
  badge?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}

/**
 * Service layer matching Prisma query signatures.
 * In Stage A (`NEXT_PUBLIC_UI_PREVIEW=true`), resolves synchronously/asynchronously
 * from typed fixtures; later swappable for Prisma queries without UI edits.
 */
export async function getCategories(): Promise<CategoryInfo[]> {
  if (isUiPreviewEnabled()) {
    return CATEGORY_FIXTURES;
  }
  return CATEGORY_FIXTURES;
}

export async function getProducts(filters: ProductFilterParams = {}): Promise<Product[]> {
  const source = isUiPreviewEnabled() ? PRODUCT_FIXTURES : PRODUCT_FIXTURES;
  let list = [...source];

  if (filters.category && filters.category !== 'all') {
    list = list.filter((p) => p.categorySlug === filters.category);
  }

  if (filters.badge) {
    const badgeUpper = filters.badge.toUpperCase();
    list = list.filter((p) => p.badge?.toUpperCase() === badgeUpper);
  }

  if (filters.collection) {
    const colLower = filters.collection.toLowerCase();
    list = list.filter(
      (p) =>
        p.collectionTags.some((t) => t.toLowerCase().includes(colLower)) ||
        p.occasionTags.some((t) => t.toLowerCase().includes(colLower))
    );
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q) ||
        p.collectionTags.some((t) => t.toLowerCase().includes(q))
    );
  }

  switch (filters.sort) {
    case 'price-asc':
      list.sort((a, b) => a.priceInr - b.priceInr);
      break;
    case 'price-desc':
      list.sort((a, b) => b.priceInr - a.priceInr);
      break;
    case 'newest':
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'featured':
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return list;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const list = await getProducts();
  return list.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const list = await getProducts();
  return list.find((p) => p.id === id) ?? null;
}

export async function getSpotlightProduct(): Promise<Product> {
  const list = await getProducts();
  return list.find((p) => p.isSpotlight) ?? list[0];
}

export async function getPairedProducts(product: Product): Promise<Product[]> {
  const list = await getProducts();
  return product.pairWithIds
    .map((id) => list.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
}
