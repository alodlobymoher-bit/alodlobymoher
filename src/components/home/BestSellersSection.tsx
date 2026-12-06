import React from 'react';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/types/store';

interface BestSellersSectionProps {
  products: Product[];
}

export function BestSellersSection({ products }: BestSellersSectionProps) {
  // Prioritize pieces carrying the BESTSELLER badge or highest customer review counts
  const bestSellers = [...products]
    .sort((a, b) => {
      const aBadge = a.badge === 'BESTSELLER' ? 1 : 0;
      const bBadge = b.badge === 'BESTSELLER' ? 1 : 0;
      if (bBadge !== aBadge) return bBadge - aBadge;
      return b.reviewCount - a.reviewCount;
    })
    .slice(0, 4);

  return (
    <section className="py-16 sm:py-22 bg-[var(--bg-ivory)] border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              <Star className="w-3.5 h-3.5 fill-current" />
              CLIENT FAVORITES • MOST LOVED
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)] leading-tight">
              Best Sellers
            </h2>
          </div>

          <Link
            href="/shop?badge=BESTSELLER"
            className="text-xs tracking-[0.2em] uppercase font-editorial text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] inline-flex items-center gap-1.5"
          >
            Shop All Best Sellers
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
