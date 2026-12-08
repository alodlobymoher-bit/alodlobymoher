'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { CategoryInfo, CategorySlug, Product } from '@/types/store';

interface ShopCatalogClientProps {
  products: Product[];
  categories: CategoryInfo[];
}

const OCCASION_CHIPS = [
  'All',
  'Signature Magenta',
  'Anti-Tarnish',
  'Festive',
  'Cocktail',
  'Everyday',
];

export function ShopCatalogClient({ products, categories }: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramCat = (searchParams.get('category') as CategorySlug | null) ?? 'all';
  const paramCol = searchParams.get('collection') ?? '';
  const paramBadge = searchParams.get('badge') ?? '';
  const paramSearch = searchParams.get('search') ?? '';
  const paramSort = searchParams.get('sort') ?? 'featured';

  const [selectedCategory, setSelectedCategory] = useState<'all' | CategorySlug>(paramCat);
  const [selectedCollection, setSelectedCollection] = useState(paramCol || 'All');
  const [selectedBadge, setSelectedBadge] = useState(paramBadge);
  const [searchTerm, setSearchTerm] = useState(paramSearch);
  const [priceCapInr, setPriceCapInr] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState(paramSort);

  useEffect(() => {
    setSelectedCategory((searchParams.get('category') as CategorySlug | null) ?? 'all');
    setSelectedCollection(searchParams.get('collection') ?? 'All');
    setSelectedBadge(searchParams.get('badge') ?? '');
    setSearchTerm(searchParams.get('search') ?? '');
    setSortBy(searchParams.get('sort') ?? 'featured');
  }, [searchParams]);

  const activeCategoryInfo = categories.find((c) => c.slug === selectedCategory) ?? null;

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    if (selectedBadge) {
      list = list.filter((p) => p.badge?.toUpperCase() === selectedBadge.toUpperCase());
    }

    if (selectedCollection && selectedCollection !== 'All') {
      const col = selectedCollection.toLowerCase();
      list = list.filter(
        (p) =>
          p.collectionTags.some((t) => t.toLowerCase().includes(col)) ||
          p.occasionTags.some((t) => t.toLowerCase().includes(col))
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q) ||
          p.collectionTags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (priceCapInr) {
      list = list.filter((p) => p.priceInr <= priceCapInr);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price-desc':
        list.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'newest':
        list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }

    return list;
  }, [products, selectedCategory, selectedCollection, selectedBadge, searchTerm, priceCapInr, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedCollection('All');
    setSelectedBadge('');
    setSearchTerm('');
    setPriceCapInr(null);
    setSortBy('featured');
    router.replace('/shop', { scroll: false });
  };

  return (
    <div className="bg-[var(--bg-ivory)] min-h-screen">
      {/* Editorial Category Hero Header */}
      <div className="relative bg-[var(--bg-obsidian)] text-white overflow-hidden">
        {activeCategoryInfo && (
          <Image
            src={activeCategoryInfo.heroImage}
            alt={activeCategoryInfo.name}
            fill
            sizes="100vw"
            className="object-cover opacity-35"
          />
        )}
        <div className="relative z-10 mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-14 sm:py-18 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta-soft)]">
              {activeCategoryInfo ? activeCategoryInfo.kicker : 'THE COMPLETE ATELIER'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl text-white">
              {activeCategoryInfo ? activeCategoryInfo.name : 'Shop All Curated Pieces'}
            </h1>
            <p className="text-sm text-white/80 leading-relaxed">
              {activeCategoryInfo
                ? activeCategoryInfo.description
                : 'Explore fluid heritage tailoring, waterproof 18K anti-tarnish jewellery, and sculpted bags—each shipped in our signature cerise carrier.'}
            </p>
          </div>
          <div className="text-xs tracking-[0.2em] uppercase text-white/75 font-editorial">
            Showing {filteredProducts.length} of {products.length} pieces
          </div>
        </div>
      </div>

      {/* Interactive Filter Toolbar */}
      <div className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] sticky top-[106px] z-30">
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'clothing', label: 'Clothing' },
                { key: 'jewellery', label: 'Jewellery' },
                { key: 'bags', label: 'Bags' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedCategory(tab.key as 'all' | CategorySlug)}
                  className={`px-4 py-2 text-[11px] tracking-[0.2em] uppercase font-editorial border transition-colors cursor-pointer ${
                    selectedCategory === tab.key
                      ? 'bg-[var(--brand-magenta)] border-[var(--brand-magenta)] text-white font-semibold'
                      : 'bg-[var(--bg-ivory)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--brand-magenta)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Price & Sort Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--brand-magenta)]" />
                <span className="hidden sm:inline uppercase tracking-[0.14em] text-[10px]">
                  Refine
                </span>
              </div>

              <select
                value={priceCapInr ?? ''}
                onChange={(e) =>
                  setPriceCapInr(e.target.value ? Number(e.target.value) : null)
                }
                aria-label="Filter by price ceiling"
                className="bg-[var(--bg-ivory)] border border-[var(--border-hairline)] px-3 py-2 text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-magenta)]"
              >
                <option value="">All Prices</option>
                <option value="3000">Under ₹3,000</option>
                <option value="6500">Under ₹6,500</option>
                <option value="10000">Under ₹10,000</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="bg-[var(--bg-ivory)] border border-[var(--border-hairline)] px-3 py-2 text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-magenta)]"
              >
                <option value="featured">Curated Featured</option>
                <option value="newest">Newest Drops</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Occasion & Collection Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {OCCASION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setSelectedCollection(chip)}
                  className={`px-3 py-1 text-[11px] rounded-full border transition-colors cursor-pointer ${
                    selectedCollection.toLowerCase() === chip.toLowerCase()
                      ? 'bg-[var(--bg-obsidian)] border-[var(--bg-obsidian)] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--brand-magenta)]'
                  }`}
                >
                  {chip}
                </button>
              ))}
              {selectedBadge && (
                <span className="px-3 py-1 text-[11px] bg-[var(--bg-blush)] text-[var(--brand-magenta)] border border-[var(--brand-magenta-border)] inline-flex items-center gap-1.5">
                  Badge: {selectedBadge}
                  <button
                    type="button"
                    onClick={() => setSelectedBadge('')}
                    aria-label="Clear badge filter"
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="px-3 py-1 text-[11px] bg-[var(--bg-blush)] text-[var(--brand-magenta)] border border-[var(--brand-magenta-border)] inline-flex items-center gap-1.5">
                  Search: &ldquo;{searchTerm}&rdquo;
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search term"
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            {(selectedCategory !== 'all' ||
              selectedCollection !== 'All' ||
              selectedBadge ||
              searchTerm ||
              priceCapInr) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] tracking-[0.16em] uppercase text-[var(--brand-magenta)] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-12 sm:py-16">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-8">
            <h2 className="font-display text-3xl text-[var(--ink-primary)]">
              No Atelier Matches Found
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
              Adjust your category, price ceiling, or collection filters to explore our full range of clothing, jewellery, and bags.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="bg-[var(--brand-magenta)] text-white px-7 py-3 text-xs tracking-[0.2em] uppercase font-semibold cursor-pointer"
            >
              Show All Pieces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
