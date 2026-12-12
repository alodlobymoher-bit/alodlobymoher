'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Heart, ShieldCheck, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/format';

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    currency,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setActiveImageIdx(0);
      const def =
        quickViewProduct.variants.find((v) => v.isDefault) ??
        quickViewProduct.variants[0];
      setSelectedVariantId(def?.id ?? '');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const activeVariant =
    quickViewProduct.variants.find((v) => v.id === selectedVariantId) ??
    quickViewProduct.variants[0];
  const activeImg =
    quickViewProduct.images[activeImageIdx] ?? quickViewProduct.images[0];
  const wishlisted = isWishlisted(quickViewProduct.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${quickViewProduct.title}`}
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={closeQuickView}
      />

      <div className="relative z-10 w-full max-w-4xl bg-[var(--bg-ivory)] shadow-2xl border border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto animate-fade-up">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-[var(--bg-surface)]/90 hover:bg-[var(--brand-magenta)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Left Image Column */}
        <div className="md:col-span-6 bg-[var(--bg-cream)] flex flex-col">
          <div className="relative aspect-[3/4] w-full">
            {activeImg && (
              <Image
                src={activeImg.url}
                alt={activeImg.alt}
                fill
                sizes="(max-width: 768px) 100vw, 450px"
                className="object-cover"
              />
            )}
            {quickViewProduct.badge && (
              <span className="absolute top-4 left-4 bg-[var(--brand-magenta)] text-white px-3 py-1 text-[10px] tracking-[0.2em] uppercase font-semibold">
                {quickViewProduct.badge}
              </span>
            )}
          </div>
          {quickViewProduct.images.length > 1 && (
            <div className="flex gap-2 p-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
              {quickViewProduct.images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`relative w-14 h-16 overflow-hidden border-2 cursor-pointer ${
                    i === activeImageIdx
                      ? 'border-[var(--brand-magenta)]'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <Image src={img.url} alt={img.alt} fill sizes="60px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Column */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta)] font-semibold">
                ALO DLO • {quickViewProduct.categorySlug}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
                <Star className="w-3.5 h-3.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                {quickViewProduct.rating} ({quickViewProduct.reviewCount})
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[var(--ink-primary)] leading-tight">
                {quickViewProduct.title}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">
                {quickViewProduct.subtitle}
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-xl font-semibold text-[var(--ink-primary)]">
                {formatPrice(activeVariant?.priceInr ?? quickViewProduct.priceInr, currency)}
              </span>
              {(activeVariant?.compareAtInr ?? quickViewProduct.compareAtInr) && (
                <span className="text-sm text-[var(--ink-muted)] line-through">
                  {formatPrice(
                    (activeVariant?.compareAtInr ?? quickViewProduct.compareAtInr)!,
                    currency
                  )}
                </span>
              )}
              <span className="text-[11px] text-[var(--ink-muted)]">Inclusive of taxes</span>
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {quickViewProduct.description}
            </p>

            {/* Variant Selector */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Select Option
                </span>
                <span className="font-medium text-[var(--ink-primary)]">
                  {activeVariant?.label}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-3.5 py-2 text-xs border transition-all inline-flex items-center gap-2 cursor-pointer ${
                        selected
                          ? 'border-[var(--brand-magenta)] bg-[var(--bg-blush)] text-[var(--ink-primary)] font-semibold'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      {variant.size ?? variant.colorName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[var(--bg-cream)] p-3.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[var(--brand-magenta)]" />
                <span>{quickViewProduct.specs.material}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-magenta)]" />
                <span>{quickViewProduct.specs.care}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewProduct.id, activeVariant.id, 1);
                  closeQuickView();
                }}
                disabled={!activeVariant?.stockCount}
                className="disabled:opacity-60 disabled:pointer-events-none flex-1 bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white py-3.5 px-6 text-xs tracking-[0.22em] uppercase font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {activeVariant?.stockCount ? 'Add to Bag' : 'Sold Out'}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label="Save to wishlist"
                className={`px-4 border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[var(--brand-magenta)] bg-[var(--brand-magenta)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--brand-magenta)]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              href={`/product/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="block text-center text-xs tracking-[0.18em] uppercase text-[var(--ink-secondary)] hover:text-[var(--brand-magenta)] underline underline-offset-4 pt-1"
            >
              View Full Product Atelier Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
