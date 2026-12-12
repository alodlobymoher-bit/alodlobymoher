'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  Gift,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { useStore } from '@/context/StoreContext';
import { calcDiscountPercent, formatPrice } from '@/lib/format';
import type { Product } from '@/types/store';

interface ProductDetailClientProps {
  product: Product;
  pairedProducts: Product[];
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  pairedProducts,
  relatedProducts,
}: ProductDetailClientProps) {
  const { currency, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.isDefault)?.id ?? product.variants[0]?.id ?? ''
  );
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string>('material');

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const activeImage = product.images[activeImageIdx] ?? product.images[0];
  const wishlisted = isWishlisted(product.id);
  const discountPct = calcDiscountPercent(
    activeVariant?.priceInr ?? product.priceInr,
    activeVariant?.compareAtInr ?? product.compareAtInr
  );

  const accordions = [
    {
      id: 'material',
      title: 'Material & Craftsmanship',
      body: `${product.specs.material}. ${product.specs.craftsmanship}.`,
    },
    {
      id: 'fit',
      title: product.categorySlug === 'clothing' ? 'Fit & Sizing Notes' : 'Dimensions & Fit',
      body: product.specs.dimensionsOrFit,
    },
    {
      id: 'care',
      title: 'Atelier Care Guide',
      body: product.specs.care,
    },
    {
      id: 'packaging',
      title: 'Signature Cerise Carrier & Delivery',
      body: 'Every order ships wrapped in tissue, dust pouches, and our signature glossy electric cerise ALO DLO bag with braided black cords. Express delivery is complimentary above ₹4,999.',
    },
  ];

  return (
    <div className="bg-[var(--bg-ivory)] min-h-screen">
      {/* Breadcrumb */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-3.5 flex items-center gap-2 text-xs text-[var(--ink-muted)]"
        >
          <Link href="/" className="hover:text-[var(--brand-magenta)]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="capitalize hover:text-[var(--brand-magenta)]"
          >
            {product.categorySlug}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[var(--ink-primary)] truncate">{product.title}</span>
        </nav>
      </div>

      {/* Main Product Showcase */}
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] w-full bg-[var(--bg-cream)] overflow-hidden group">
              {activeImage && (
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              {product.badge && (
                <span className="absolute top-4 left-4 bg-[var(--brand-magenta)] text-white px-3.5 py-1.5 text-[10px] tracking-[0.22em] uppercase font-semibold">
                  {product.badge}
                </span>
              )}
              {discountPct && (
                <span className="absolute top-4 right-4 bg-[var(--bg-surface)]/95 text-[var(--ink-primary)] px-3 py-1 text-[10px] tracking-[0.18em] uppercase font-semibold">
                  Save {discountPct}%
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-[3/4] overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === activeImageIdx
                        ? 'border-[var(--brand-magenta)]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <Image src={img.url} alt={img.alt} fill sizes="140px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Details */}
          <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-28">
            <div className="space-y-2.5 border-b border-[var(--border-hairline)] pb-6">
              <div className="flex items-center justify-between">
                <span className="font-editorial text-[11px] tracking-[0.26em] uppercase text-[var(--brand-magenta)]">
                  ALO DLO • {product.categorySlug}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                  <Star className="w-3.5 h-3.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)] leading-[1.1]">
                {product.title}
              </h1>
              <p className="text-sm text-[var(--ink-secondary)]">{product.subtitle}</p>

              <div className="pt-2 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[var(--ink-primary)]">
                  {formatPrice(activeVariant?.priceInr ?? product.priceInr, currency)}
                </span>
                {(activeVariant?.compareAtInr ?? product.compareAtInr) && (
                  <span className="text-base text-[var(--ink-muted)] line-through">
                    {formatPrice(
                      (activeVariant?.compareAtInr ?? product.compareAtInr)!,
                      currency
                    )}
                  </span>
                )}
                <span className="text-xs text-[var(--ink-muted)]">
                  Inclusive of all taxes
                </span>
              </div>
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {product.description}
            </p>

            {/* Variant Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="tracking-[0.2em] uppercase text-[var(--ink-muted)] font-editorial">
                  Select Edition —{' '}
                  <strong className="text-[var(--ink-primary)]">
                    {activeVariant?.label}
                  </strong>
                </span>
                <span className="text-[var(--brand-magenta)] font-medium">
                  {!activeVariant?.stockCount
                    ? 'Sold out'
                    : activeVariant.stockCount <= 5
                    ? `Only ${activeVariant.stockCount} left`
                    : 'In stock, ready to ship'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const selected = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-4 py-2.5 text-xs border transition-all inline-flex items-center gap-2 cursor-pointer ${
                        selected
                          ? 'border-[var(--brand-magenta)] bg-[var(--bg-blush)] text-[var(--ink-primary)] font-semibold'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      {v.size ?? v.colorName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Bag */}
            <div className="flex flex-wrap sm:flex-nowrap gap-3 pt-1">
              <div className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 py-3.5 hover:bg-[var(--bg-cream)] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3.5 py-3.5 hover:bg-[var(--bg-cream)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product.id, activeVariant.id, quantity)}
                disabled={!activeVariant?.stockCount}
                className="disabled:opacity-60 disabled:pointer-events-none flex-1 bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white py-4 px-6 text-xs tracking-[0.24em] uppercase font-semibold inline-flex items-center justify-center gap-2 shadow-[var(--shadow-magenta)] transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {activeVariant?.stockCount ? 'Add To Atelier Bag' : 'Sold Out'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`px-4 border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[var(--brand-magenta)] bg-[var(--brand-magenta)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--brand-magenta)]'
                }`}
              >
                <Heart className={`w-4.5 h-4.5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Luxury Assurance Strip */}
            <div className="grid grid-cols-3 gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-center text-[11px] text-[var(--ink-secondary)]">
              <div className="space-y-1">
                <Gift className="w-4 h-4 text-[var(--brand-magenta)] mx-auto" />
                <p>Signature Cerise Bag</p>
              </div>
              <div className="space-y-1 border-x border-[var(--border-hairline)]">
                <Truck className="w-4 h-4 text-[var(--brand-magenta)] mx-auto" />
                <p>Free Ship ₹4,999+</p>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-[var(--brand-magenta)] mx-auto" />
                <p>14-Day Easy Exchange</p>
              </div>
            </div>

            {/* Expandable Specification Accordions */}
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full py-4 flex items-center justify-between text-left cursor-pointer"
                    >
                      <span className="text-xs tracking-[0.2em] uppercase font-editorial text-[var(--ink-primary)]">
                        {acc.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--brand-magenta)] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs text-[var(--ink-secondary)] leading-relaxed">
                        {acc.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Cross-Category Complete the Look */}
            {pairedProducts.length > 0 && (
              <div className="bg-[var(--bg-blush)]/60 border border-[var(--brand-magenta-border)] p-5 space-y-3">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta)] font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  COMPLETE THE ENSEMBLE
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pairedProducts.map((pair) => {
                    const def =
                      pair.variants.find((v) => v.isDefault) ?? pair.variants[0];
                    return (
                      <div
                        key={pair.id}
                        className="flex items-center gap-3 bg-[var(--bg-surface)] p-2.5 border border-[var(--border-hairline)]"
                      >
                        <Link
                          href={`/product/${pair.slug}`}
                          className="relative w-14 h-18 bg-[var(--bg-cream)] shrink-0 overflow-hidden"
                        >
                          {pair.images[0] && (
                            <Image
                              src={pair.images[0].url}
                              alt={pair.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${pair.slug}`}
                            className="text-xs font-medium text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] truncate block"
                          >
                            {pair.title}
                          </Link>
                          <p className="text-[11px] text-[var(--ink-secondary)]">
                            {formatPrice(pair.priceInr, currency)}
                          </p>
                          <button
                            type="button"
                            onClick={() => def && addToCart(pair.id, def.id, 1)}
                            className="mt-1 text-[10px] tracking-[0.16em] uppercase text-[var(--brand-magenta)] font-semibold hover:underline cursor-pointer"
                          >
                            + Add Pair
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[var(--border-hairline)] space-y-8">
            <div className="space-y-1.5">
              <p className="font-editorial text-[11px] tracking-[0.26em] uppercase text-[var(--brand-magenta)]">
                CURATED FOR YOU
              </p>
              <h2 className="font-display text-3xl text-[var(--ink-primary)]">
                You May Also Love
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
