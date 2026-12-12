'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCatalog } from '@/lib/client/useCatalog';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/format';

const TRENDING_QUERIES = [
  'Co-ord',
  'Baroque Pearl',
  'Cerise',
  'Anti-Tarnish',
  'Clutch',
  'Velvet',
];

export function SearchModal() {
  const { isSearchOpen, closeSearch, currency } = useStore();
  const [query, setQuery] = useState('');

  const products = useCatalog(isSearchOpen);

  useEffect(() => {
    if (!isSearchOpen) setQuery('');
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products ?? [];
    if (!q) return list.slice(0, 4);
    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q) ||
        p.collectionTags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, products]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search ALO DLO"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={closeSearch}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] shadow-2xl p-6 sm:p-8 space-y-6 animate-fade-up">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)] pb-3 gap-3">
          <Search className="w-5 h-5 text-[var(--brand-magenta)] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clothing, anti-tarnish jewellery, clutches, totes..."
            className="flex-1 bg-transparent text-base sm:text-lg text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Trending Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] mr-1">
            Trending:
          </span>
          {TRENDING_QUERIES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="px-3 py-1 text-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--brand-magenta)] hover:text-[var(--brand-magenta)] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Predictive Matches */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
              {query.trim() ? `${results.length} Curated Matches` : 'Featured Atelier Pieces'}
            </p>
            <Link
              href={query.trim() ? `/shop?search=${encodeURIComponent(query)}` : '/shop'}
              onClick={closeSearch}
              className="text-xs tracking-[0.16em] uppercase text-[var(--brand-magenta)] inline-flex items-center gap-1 hover:underline"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {products === null ? (
            <p className="py-8 text-center text-sm text-[var(--ink-secondary)]">Searching the atelier…</p>
          ) : results.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-secondary)]">
              No pieces matched &ldquo;{query}&rdquo;. Try searching &ldquo;Pearl&rdquo;, &ldquo;Tote&rdquo;, or &ldquo;Co-ord&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto thin-scrollbar pr-1">
              {results.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-3.5 p-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--brand-magenta)] transition-colors group"
                >
                  <div className="relative w-16 h-20 bg-[var(--bg-cream)] shrink-0 overflow-hidden">
                    {item.images[0] && (
                      <Image
                        src={item.images[0].url}
                        alt={item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
                      {item.categorySlug}
                    </p>
                    <h4 className="font-display text-base text-[var(--ink-primary)] group-hover:text-[var(--brand-magenta)] truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs font-semibold text-[var(--ink-primary)] mt-1">
                      {formatPrice(item.priceInr, currency)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
