'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { calcDiscountPercent, formatPrice } from '@/lib/format';
import type { Product } from '@/types/store';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { currency, addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.isDefault)?.id ?? product.variants[0]?.id ?? ''
  );

  const primaryImg = product.images[0];
  const secondaryImg = product.images[1] ?? product.images[0];
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const wishlisted = isWishlisted(product.id);
  const discountPct = calcDiscountPercent(
    activeVariant?.priceInr ?? product.priceInr,
    activeVariant?.compareAtInr ?? product.compareAtInr
  );

  // Deduplicate color swatches by colorName for clean card display
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );

  return (
    <article className="group flex flex-col">
      {/* 3:4 Editorial Portrait Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-cream)]">
        <Link
          href={`/product/${product.slug}`}
          className="block relative w-full h-full"
          aria-label={product.title}
        >
          {primaryImg && (
            <Image
              src={primaryImg.url}
              alt={primaryImg.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center transition-all duration-700 group-hover:scale-[1.03]"
            />
          )}
          {secondaryImg && secondaryImg.url !== primaryImg?.url && (
            <Image
              src={secondaryImg.url}
              alt={secondaryImg.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Top-left Signature Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.badge && (
            <span
              className={`px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase font-semibold ${
                product.badge === 'SIGNATURE' || product.badge === 'NEW DROP'
                  ? 'bg-[var(--brand-magenta)] text-white'
                  : 'bg-[var(--bg-obsidian)] text-white'
              }`}
            >
              {product.badge}
            </span>
          )}
          {discountPct && (
            <span className="px-2 py-0.5 text-[9px] tracking-[0.16em] uppercase bg-[var(--bg-surface)]/95 text-[var(--ink-primary)] font-medium">
              Save {discountPct}%
            </span>
          )}
        </div>

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-sm transition-all cursor-pointer ${
            wishlisted
              ? 'bg-[var(--brand-magenta)] text-white'
              : 'bg-[var(--bg-surface)]/85 text-[var(--ink-primary)] hover:bg-[var(--brand-magenta)] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Hover Action Bar (Miri / House of Reine Quick Add + Quick View) */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex gap-2 bg-gradient-to-t from-black/65 via-black/30 to-transparent pt-8">
          <button
            type="button"
            onClick={() => addToCart(product.id, activeVariant.id, 1)}
            disabled={!activeVariant?.stockCount}
            className="disabled:opacity-60 disabled:pointer-events-none flex-1 bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white py-2.5 px-3 text-[10px] tracking-[0.2em] uppercase font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {activeVariant?.stockCount ? 'Add to Bag' : 'Sold Out'}
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.title}`}
            className="bg-[var(--bg-surface)] hover:bg-[var(--bg-blush)] text-[var(--ink-primary)] p-2.5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] font-editorial">
              {product.categorySlug}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1.5">
                {uniqueColors.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    title={v.colorName}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`w-3 h-3 rounded-full border transition-transform cursor-pointer ${
                      activeVariant?.colorName === v.colorName
                        ? 'border-[var(--brand-magenta)] scale-125 ring-1 ring-[var(--brand-magenta)] ring-offset-1'
                        : 'border-black/20'
                    }`}
                    style={{ backgroundColor: v.colorHex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link href={`/product/${product.slug}`} className="block group-hover:text-[var(--brand-magenta)] transition-colors">
            <h3 className="font-display text-[17px] leading-snug text-[var(--ink-primary)] group-hover:text-[var(--brand-magenta)] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
          <p className="text-xs text-[var(--ink-secondary)] line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        <div className="pt-1 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-[var(--ink-primary)]">
            {formatPrice(activeVariant?.priceInr ?? product.priceInr, currency)}
          </span>
          {(activeVariant?.compareAtInr ?? product.compareAtInr) && (
            <span className="text-xs text-[var(--ink-muted)] line-through">
              {formatPrice(
                (activeVariant?.compareAtInr ?? product.compareAtInr)!,
                currency
              )}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
