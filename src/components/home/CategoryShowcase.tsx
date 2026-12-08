import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { CategoryInfo } from '@/types/store';

interface CategoryShowcaseProps {
  categories: CategoryInfo[];
}

export function CategoryShowcase({ categories }: CategoryShowcaseProps) {
  return (
    <section className="py-16 sm:py-22 bg-[var(--bg-ivory)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-2">
            <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              SHOP BY CATEGORY
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)] leading-tight">
              Three Pillars of The House
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs tracking-[0.2em] uppercase font-editorial text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] inline-flex items-center gap-1.5"
          >
            View Complete Catalog
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[4/5] overflow-hidden bg-[var(--bg-cream)] block"
            >
              <Image
                src={cat.heroImage}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#110C0F]/85 via-[#110C0F]/20 to-transparent" />

              {/* Top Right Tag */}
              <span className="absolute top-4 right-4 bg-[var(--bg-surface)]/90 text-[var(--ink-primary)] px-3 py-1 text-[10px] tracking-[0.2em] uppercase font-medium">
                {cat.itemCountLabel}
              </span>

              {/* Bottom Copy */}
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 text-white space-y-2">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[var(--brand-magenta-soft)] font-semibold">
                  {cat.kicker}
                </p>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display text-3xl text-white group-hover:text-[var(--brand-magenta-soft)] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-white/80 mt-1 line-clamp-2 max-w-xs">
                      {cat.description}
                    </p>
                  </div>
                  <span className="w-10 h-10 shrink-0 bg-[var(--brand-magenta)] text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    <ArrowUpRight className="w-4.5 h-4.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
