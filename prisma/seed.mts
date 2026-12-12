/** Loads the original sample catalog and creates the first admin. Safe to re-run: it never overwrites. */
import { PrismaClient } from '@prisma/client';
import { CATEGORY_FIXTURES, PRODUCT_FIXTURES } from '../src/lib/fixtures/catalog.ts';
import { hashPassword } from '../src/lib/server/password.ts';

const db = new PrismaClient();
const NOUNS: Record<string, string> = {
  clothing: 'Curated Silhouettes',
  jewellery: 'Signature Pieces',
  bags: 'Artisanal Editions',
};

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && password.length >= 10) {
    await db.adminUser.upsert({
      where: { email },
      update: {},
      create: { email, name: 'Admin', passwordHash: await hashPassword(password) },
    });
    console.log('Admin account ready.');
  } else {
    console.log('Skipped admin: set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters).');
  }

  for (const [index, c] of CATEGORY_FIXTURES.entries()) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        id: c.id,
        slug: c.slug,
        name: c.name,
        kicker: c.kicker,
        headline: c.headline,
        description: c.description,
        heroImage: c.heroImage,
        countNoun: NOUNS[c.slug] ?? 'Pieces',
        sortOrder: index,
      },
    });
  }

  if ((await db.product.count()) === 0) {
    const categories = await db.category.findMany();
    // Fixture ids are kept so editorial content and saved bags still point at the right pieces.
    for (const p of PRODUCT_FIXTURES) {
      await db.product.create({
        data: {
          id: p.id,
          slug: p.slug,
          title: p.title,
          subtitle: p.subtitle,
          description: p.description,
          categoryId: categories.find((c) => c.slug === p.categorySlug)!.id,
          collectionTags: p.collectionTags,
          occasionTags: p.occasionTags,
          badge: p.badge ?? null,
          priceInr: p.priceInr,
          compareAtInr: p.compareAtInr ?? null,
          isFeatured: p.isFeatured,
          isSpotlight: p.isSpotlight,
          rating: p.rating,
          reviewCount: p.reviewCount,
          material: p.specs.material,
          craftsmanship: p.specs.craftsmanship,
          care: p.specs.care,
          dimensionsOrFit: p.specs.dimensionsOrFit,
          pairWithIds: p.pairWithIds,
          createdAt: new Date(p.createdAt),
          images: {
            create: p.images.map((i) => ({
              id: i.id,
              url: i.url,
              alt: i.alt,
              isPrimary: i.isPrimary,
              sortOrder: i.sortOrder,
            })),
          },
          variants: {
            create: p.variants.map((v, order) => ({
              id: v.id,
              sku: v.sku,
              label: v.label,
              colorName: v.colorName,
              colorHex: v.colorHex,
              size: v.size ?? null,
              priceInr: v.priceInr,
              compareAtInr: v.compareAtInr ?? null,
              stockCount: v.stockCount,
              isDefault: v.isDefault,
              sortOrder: order,
            })),
          },
        },
      });
    }
    console.log(`Seeded ${PRODUCT_FIXTURES.length} products.`);
  }

  for (const coupon of [
    { code: 'ALODLO10', percentOff: 10, label: '10% Atelier Welcome' },
    { code: 'REINE15', percentOff: 15, label: '15% Statement Edit' },
  ]) {
    await db.coupon.upsert({ where: { code: coupon.code }, update: {}, create: coupon });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
