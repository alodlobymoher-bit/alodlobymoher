'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/types/store';

const FRESH_MS = 60_000;
let cached: { at: number; request: Promise<Product[]> } | null = null;

function load(): Promise<Product[]> {
  if (!cached || Date.now() - cached.at > FRESH_MS) {
    const request = fetch('/api/catalog').then(async (res) => {
      if (!res.ok) throw new Error('Catalog unavailable');
      return ((await res.json()) as { products: Product[] }).products;
    });
    request.catch(() => (cached = null));
    cached = { at: Date.now(), request };
  }
  return cached.request;
}

/** Fetched only when something that needs it is on screen. `null` while loading. */
export function useCatalog(enabled = true): Product[] | null {
  const [products, setProducts] = useState<Product[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    load()
      .then((list) => live && setProducts(list))
      .catch(() => live && setProducts([]));
    return () => {
      live = false;
    };
  }, [enabled]);
  return products;
}
