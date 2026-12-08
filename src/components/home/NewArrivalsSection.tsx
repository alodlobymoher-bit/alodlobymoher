'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { CategorySlug, Product } from '@/types/store';

interface NewArrivalsSectionProps {
  products: Product[];
}

const TABS: { key: 'all' | CategorySlug; label: string }[] = [
  { key: 'all', label: 'All New Drops' },
  { key: 'clothing', label: 'Clothing' },
  { key: 'jewellery', label: 'Jewellery' },
  { key: 'bags', label: 'Bags' },
];

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  const [activeTab, setActiveTab] = useState<'all' | CategorySlug>('all');

  const sortedNewest = useMemo(() => {
    const base = [...products].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (activeTab === 'all') {
      // Highlight newest drop across all three pillars
      return base.slice(0, 4);
    }
    return base.filter((p) => p.categorySlug === activeTab).slice(0, 4);
  }, [activeTab, products]);

  return (
    <section className="py-16 sm:py-22 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              <Sparkles className="w-3.5 h-3.5" />
              NEW DROP • JUST LANDED
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)] leading-tight">
              New Arrivals
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 text-[11px] tracking-[0.2em] uppercase font-editorial border transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-magenta)] border-[var(--brand-magenta)] text-white shadow-[var(--shadow-magenta)]'
                      : 'bg-[var(--bg-ivory)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--brand-magenta)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
          {sortedNewest.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="pt-2 text-center">
          <Link
            href={
              activeTab === 'all'
                ? '/shop?sort=newest'
                : `/shop?category=${activeTab}&sort=newest`
            }
            className="inline-flex items-center gap-2.5 border border-[var(--ink-primary)] hover:bg-[var(--brand-magenta)] hover:border-[var(--brand-magenta)] hover:text-white text-[var(--ink-primary)] px-8 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold transition-all"
          >
            View All New Arrivals
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
