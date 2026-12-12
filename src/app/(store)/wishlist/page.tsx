'use client';

import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { useStore } from '@/context/StoreContext';
import { useCatalog } from '@/lib/client/useCatalog';

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const products = useCatalog(wishlistIds.length > 0);
  const savedProducts = (products ?? []).filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-[var(--bg-ivory)] min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="border-b border-[var(--border-hairline)] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              SAVED WARDROBE
            </p>
            <h1 className="font-display text-4xl text-[var(--ink-primary)]">
              Your Wishlist ({savedProducts.length})
            </h1>
          </div>
          <Link
            href="/shop"
            className="text-xs tracking-[0.2em] uppercase font-editorial text-[var(--brand-magenta)] hover:underline"
          >
            Continue Exploring →
          </Link>
        </div>

        {wishlistIds.length > 0 && products === null ? (
          <p className="py-20 text-center text-sm text-[var(--ink-muted)]">Loading your saved pieces…</p>
        ) : savedProducts.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] py-20 px-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto bg-[var(--bg-blush)] text-[var(--brand-magenta)] rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-display text-3xl text-[var(--ink-primary)]">
              Nothing Saved Yet
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
              Tap the heart icon on any co-ord, waterproof 18K jewellery piece, or sculpted bag to curate your personal ALO DLO edit.
            </p>
            <Link
              href="/shop"
              className="inline-block bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white px-8 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold transition-colors"
            >
              Browse Curated Edit
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
