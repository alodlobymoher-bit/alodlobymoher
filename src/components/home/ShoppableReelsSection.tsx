'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/format';
import type { Product, ShoppableReel } from '@/types/store';

interface ShoppableReelsSectionProps {
  reels: ShoppableReel[];
  allProducts: Product[];
}

export function ShoppableReelsSection({ reels, allProducts }: ShoppableReelsSectionProps) {
  const { currency, addToCart } = useStore();
  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const activeReel = activeReelIndex !== null ? reels[activeReelIndex] ?? null : null;

  // Auto-advance frames when a reel modal is open and playing
  useEffect(() => {
    if (!activeReel || !isPlaying) return;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % activeReel.frames.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [activeReel, isPlaying]);

  const openReel = (idx: number) => {
    setActiveReelIndex(idx);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const closeReel = () => {
    setActiveReelIndex(null);
    setFrameIndex(0);
  };

  const taggedProducts = activeReel
    ? activeReel.taggedProductIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  return (
    <section className="py-16 sm:py-22 bg-[var(--bg-cream)] border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
              <Sparkles className="w-3.5 h-3.5" />
              WATCH & SHOP • ATELIER REELS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-[var(--ink-primary)] leading-tight">
              Styled In Motion
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-secondary)] max-w-sm">
            Tap any vertical reel to watch the drape, shimmer, and unboxing—and add featured pieces straight to your bag.
          </p>
        </div>

        {/* 4 Vertical 9:16 Shoppable Reel Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {reels.map((reel, idx) => {
            const featuredProduct = allProducts.find(
              (p) => p.id === reel.featuredProductId
            );
            const defaultVariant =
              featuredProduct?.variants.find((v) => v.isDefault) ??
              featuredProduct?.variants[0];

            return (
              <div
                key={reel.id}
                className="group relative aspect-[9/16] bg-[var(--bg-obsidian)] overflow-hidden shadow-lg"
              >
                {/* Animated Reel Cover Visual */}
                <button
                  type="button"
                  onClick={() => openReel(idx)}
                  aria-label={`Play reel: ${reel.title}`}
                  className="absolute inset-0 w-full h-full text-left cursor-pointer"
                >
                  <Image
                    src={reel.coverImageUrl}
                    alt={reel.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover animate-reel-pan group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/85" />

                  {/* Top Story Progress Bar + Duration + Views */}
                  <div className="absolute top-3 inset-x-3 space-y-2">
                    <div className="flex gap-1">
                      {reel.frames.map((_, fIdx) => (
                        <span
                          key={fIdx}
                          className={`h-0.5 flex-1 ${
                            fIdx === 0 ? 'bg-[var(--brand-magenta)]' : 'bg-white/45'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-white/90">
                      <span className="bg-black/45 backdrop-blur-xs px-2 py-0.5">
                        {reel.durationLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 bg-black/45 backdrop-blur-xs px-2 py-0.5">
                        <Eye className="w-3 h-3" />
                        {reel.viewsLabel}
                      </span>
                    </div>
                  </div>

                  {/* Center Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-13 h-13 rounded-full bg-[var(--brand-magenta)]/90 group-hover:bg-[var(--brand-magenta)] group-hover:scale-110 text-white flex items-center justify-center shadow-[var(--shadow-magenta)] transition-all">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>

                  {/* Reel Caption Above Product Bar */}
                  <div className="absolute bottom-[78px] inset-x-3.5 text-white space-y-1">
                    <p className="text-[9px] tracking-[0.22em] uppercase text-[var(--brand-magenta-soft)] font-semibold">
                      {reel.categoryLabel}
                    </p>
                    <h3 className="font-display text-base sm:text-lg leading-snug line-clamp-2">
                      {reel.title}
                    </h3>
                  </div>
                </button>

                {/* Bottom Pinned Shoppable Product Pill */}
                {featuredProduct && (
                  <div className="absolute bottom-2.5 inset-x-2.5 z-10 bg-[var(--bg-surface)]/95 backdrop-blur-md p-2 flex items-center gap-2.5 shadow-md">
                    <Link
                      href={`/product/${featuredProduct.slug}`}
                      className="relative w-10 h-12 bg-[var(--bg-cream)] shrink-0 overflow-hidden"
                    >
                      {featuredProduct.images[0] && (
                        <Image
                          src={featuredProduct.images[0].url}
                          alt={featuredProduct.title}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${featuredProduct.slug}`}
                        className="text-[11px] font-medium text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] truncate block"
                      >
                        {featuredProduct.title}
                      </Link>
                      <p className="text-[11px] font-semibold text-[var(--brand-magenta)]">
                        {formatPrice(featuredProduct.priceInr, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        defaultVariant &&
                        addToCart(featuredProduct.id, defaultVariant.id, 1)
                      }
                      aria-label={`Add ${featuredProduct.title} to bag`}
                      className="bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white p-2 transition-colors cursor-pointer shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Shoppable Reel Player Modal */}
      {activeReel && activeReelIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
        >
          <div className="relative w-full max-w-4xl bg-[var(--bg-obsidian)] text-white grid grid-cols-1 md:grid-cols-12 overflow-hidden shadow-2xl border border-white/15 max-h-[92vh]">
            <button
              type="button"
              onClick={closeReel}
              aria-label="Close reel viewer"
              className="absolute top-3 right-3 z-30 w-9 h-9 bg-black/60 hover:bg-[var(--brand-magenta)] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left 9:16 Vertical Reel Stage */}
            <div className="md:col-span-6 relative aspect-[9/14] md:aspect-auto md:h-[620px] bg-black overflow-hidden">
              <Image
                src={activeReel.frames[frameIndex] ?? activeReel.coverImageUrl}
                alt={activeReel.title}
                fill
                sizes="450px"
                className={`object-cover transition-all duration-1000 ${
                  isPlaying ? 'animate-reel-pan' : ''
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/80" />

              {/* Multi-segment Reel Progress Bar */}
              <div className="absolute top-4 inset-x-4 z-20 space-y-2.5">
                <div className="flex gap-1.5">
                  {activeReel.frames.map((_, fIdx) => (
                    <button
                      key={fIdx}
                      type="button"
                      onClick={() => setFrameIndex(fIdx)}
                      aria-label={`Jump to reel scene ${fIdx + 1}`}
                      className={`h-1 flex-1 transition-colors cursor-pointer ${
                        fIdx <= frameIndex
                          ? 'bg-[var(--brand-magenta)]'
                          : 'bg-[var(--bg-surface)]/30'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.2em] uppercase text-white/90 font-semibold">
                    {activeReel.handle}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
                      className="w-8 h-8 rounded-full bg-black/50 hover:bg-[var(--brand-magenta)] flex items-center justify-center cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Unmute preview' : 'Mute preview'}
                      className="w-8 h-8 rounded-full bg-black/50 hover:bg-[var(--brand-magenta)] flex items-center justify-center cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Prev / Next Reel Arrows */}
              <button
                type="button"
                onClick={() =>
                  openReel((activeReelIndex - 1 + reels.length) % reels.length)
                }
                aria-label="Previous reel"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-[var(--brand-magenta)] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={() => openReel((activeReelIndex + 1) % reels.length)}
                aria-label="Next reel"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-[var(--brand-magenta)] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>

              <div className="absolute bottom-5 inset-x-5 z-20 space-y-1.5">
                <span className="inline-block bg-[var(--brand-magenta)] px-2.5 py-0.5 text-[9px] tracking-[0.2em] uppercase font-semibold">
                  {activeReel.categoryLabel}
                </span>
                <h3 className="font-display text-2xl">{activeReel.title}</h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  {activeReel.caption}
                </p>
              </div>
            </div>

            {/* Right Tagged Shoppable Items */}
            <div className="md:col-span-6 bg-[var(--bg-ivory)] text-[var(--ink-primary)] p-6 sm:p-8 flex flex-col justify-between space-y-5 overflow-y-auto">
              <div className="space-y-4">
                <div className="space-y-1 border-b border-[var(--border-hairline)] pb-4">
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta)] font-semibold">
                    SHOP FEATURED IN THIS REEL
                  </p>
                  <h4 className="font-display text-2xl text-[var(--ink-primary)]">
                    Tap To Add To Bag
                  </h4>
                </div>

                <div className="space-y-3">
                  {taggedProducts.map((item) => {
                    const defVariant =
                      item.variants.find((v) => v.isDefault) ?? item.variants[0];
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3.5 p-3 bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--brand-magenta)] transition-colors"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeReel}
                          className="relative w-16 h-20 bg-[var(--bg-cream)] shrink-0 overflow-hidden"
                        >
                          {item.images[0] && (
                            <Image
                              src={item.images[0].url}
                              alt={item.title}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          )}
                        </Link>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <span className="text-[9px] tracking-[0.2em] uppercase text-[var(--ink-muted)]">
                            {item.categorySlug}
                          </span>
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeReel}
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
                          onClick={() =>
                            defVariant && addToCart(item.id, defVariant.id, 1)
                          }
                          className="bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white px-3.5 py-2.5 text-[10px] tracking-[0.18em] uppercase font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs">
                <span className="text-[var(--ink-muted)]">
                  Reel {activeReelIndex + 1} of {reels.length}
                </span>
                <Link
                  href="/shop"
                  onClick={closeReel}
                  className="tracking-[0.18em] uppercase text-[var(--brand-magenta)] font-semibold hover:underline"
                >
                  Explore Full Catalog →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
