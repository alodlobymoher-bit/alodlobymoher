import React, { Suspense } from 'react';
import { ShopCatalogClient } from '@/components/shop/ShopCatalogClient';
import { getCategories, getProducts } from '@/lib/services/catalogService';

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-ivory)] flex items-center justify-center text-xs tracking-[0.24em] uppercase text-[var(--ink-muted)]">
          Curating Atelier Catalog...
        </div>
      }
    >
      <ShopCatalogClient products={products} categories={categories} />
    </Suspense>
  );
}
