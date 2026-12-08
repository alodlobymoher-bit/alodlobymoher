'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Sparkles, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/format';
import type { EditorialLook, Product } from '@/types/store';

interface AsSeenOnSectionProps {
  looks: EditorialLook[];
  allProducts: Product[];
}

export function AsSeenOnSection({ looks, allProducts }: AsSeenOnSectionProps) {
  const { currency, addToCart } = useStore();
  const [selectedLook, setSelectedLook] = useState<EditorialLook | null>(null);

  const selectedLookProducts = selectedLook
    ? selectedLook.productIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  return (
    <section className="py-16 sm:py-22 bg-[var(--bg-ivory)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              AS SEEN ON OUR MUSES
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)]">
              Styled Across Cities
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-secondary)] max-w-sm">
            Click any portrait to shop the exact clothing, jewellery, and handbag pairing worn by our muses.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {looks.map((look) => (
            <button
              key={look.id}
              type="button"
              onClick={() => setSelectedLook(look)}
              className="group relative aspect-[3/4] overflow-hidden bg-[var(--bg-cream)] text-left cursor-pointer"
            >
              <Image
                src={look.imageUrl}
                alt={`${look.museName} wearing ALO DLO`}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#110C0F]/85 via-black/10 to-transparent" />

              <span className="absolute top-3 right-3 bg-[var(--bg-surface)]/90 group-hover:bg-[var(--brand-magenta)] group-hover:text-white text-[var(--ink-primary)] px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase font-semibold transition-colors">
                Shop Look
              </span>

              <div className="absolute bottom-4 left-4 right-4 text-white space-y-0.5">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--brand-magenta-soft)]">
                  {look.city} • {look.handle}
                </p>
                <p className="font-display text-lg text-white">{look.museName}</p>
                <p className="text-[11px] text-white/75 line-clamp-1">{look.occasion}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Shop This Look Modal */}
      {selectedLook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Shop ${selectedLook.museName}'s Look`}
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSelectedLook(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto animate-fade-up">
            <button
              type="button"
              onClick={() => setSelectedLook(null)}
              aria-label="Close shop the look modal"
              className="absolute top-3 right-3 z-20 w-9 h-9 bg-[var(--bg-surface)] flex items-center justify-center hover:bg-[var(--brand-magenta)] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <div className="md:col-span-5 relative aspect-[3/4] bg-[var(--bg-cream)]">
              <Image
                src={selectedLook.imageUrl}
                alt={selectedLook.museName}
                fill
                sizes="340px"
                className="object-cover"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta)] font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  AS SEEN ON {selectedLook.handle.toUpperCase()}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink-primary)]">
                  {selectedLook.museName}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)] italic">
                  &ldquo;{selectedLook.quote}&rdquo;
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] font-editorial">
                  PIECES IN THIS ENSEMBLE
                </p>

                {selectedLookProducts.map((item) => {
                  const defVariant =
                    item.variants.find((v) => v.isDefault) ?? item.variants[0];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 p-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setSelectedLook(null)}
                        className="relative w-14 h-18 bg-[var(--bg-cream)] shrink-0 overflow-hidden"
                      >
                        {item.images[0] && (
                          <Image
                            src={item.images[0].url}
                            alt={item.title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] tracking-[0.2em] uppercase text-[var(--brand-magenta)]">
                          {item.categorySlug}
                        </span>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setSelectedLook(null)}
                          className="block font-display text-base text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] truncate"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs font-semibold text-[var(--ink-primary)]">
                          {formatPrice(item.priceInr, currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => defVariant && addToCart(item.id, defVariant.id, 1)}
                        className="bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white px-3 py-2 text-[10px] tracking-[0.18em] uppercase inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
