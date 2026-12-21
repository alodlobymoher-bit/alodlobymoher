import "server-only";
import type { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import type { CategoryInfo, CollectionBadge, Product } from "@/types/store";
import { db } from "./db";
import { shareInFlight } from "./shareInFlight";

const include = {
  category: { select: { slug: true } },
  images: { orderBy: { sortOrder: "asc" } },
  variants: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ProductInclude;

function toProduct(
  row: Prisma.ProductGetPayload<{ include: typeof include }>,
): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    categorySlug: row.category.slug,
    collectionTags: row.collectionTags,
    occasionTags: row.occasionTags,
    badge: row.badge as CollectionBadge | null,
    priceInr: row.priceInr,
    compareAtInr: row.compareAtInr,
    isFeatured: row.isFeatured,
    isSpotlight: row.isSpotlight,
    rating: row.rating,
    reviewCount: row.reviewCount,
    specs: {
      material: row.material,
      craftsmanship: row.craftsmanship,
      care: row.care,
      dimensionsOrFit: row.dimensionsOrFit,
    },
    images: row.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt || row.title,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })),
    variants: row.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      label: v.label,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size ?? undefined,
      priceInr: v.priceInr,
      compareAtInr: v.compareAtInr,
      stockCount: v.stockCount,
      isDefault: v.isDefault,
    })),
    pairWithIds: row.pairWithIds,
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * The whole public catalog, cached until an admin change or a stock change invalidates the
 * 'catalog' tag. Visitors are served from cache, so the database can stay asleep.
 */
export const getCatalog = shareInFlight(
  unstable_cache(
    async (): Promise<{ products: Product[]; categories: CategoryInfo[] }> => {
      const [products, categories] = await Promise.all([
        db.product.findMany({
          where: { status: "ACTIVE", category: { isActive: true } },
          include,
          orderBy: { createdAt: "desc" },
        }),
        db.category.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        }),
      ]);
      const mapped = products.map(toProduct);
      return {
        products: mapped,
        categories: categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          kicker: c.kicker,
          headline: c.headline,
          description: c.description,
          heroImage: c.heroImage || "/images/atelier-packaging.jpg",
          itemCountLabel: `${mapped.filter((p) => p.categorySlug === c.slug).length} ${c.countNoun}`,
        })),
      };
    },
    ["public-catalog-v1"],
    { tags: ["catalog"], revalidate: 86_400 },
  ),
);
