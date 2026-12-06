'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/types/store';

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(id);
  }, [slides.length]);

  const current = slides[active] ?? slides[0];
  if (!current) return null;

  return (
    <section className="relative w-full h-[76vh] min-h-[540px] max-h-[820px] overflow-hidden bg-[var(--bg-obsidian)]">
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <Image
            src={slide.imageUrl}
            alt={slide.imageAlt}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Balanced Editorial Scrim for Crisp Text Contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#110C0F]/82 via-[#110C0F]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#110C0F]/60 via-transparent to-transparent" />
        </div>
      ))}

      {/* Left Editorial Copy Container */}
      <div className="relative z-20 h-full mx-auto max-w-[var(--container-max)] px-4 sm:px-8 flex flex-col justify-end pb-16 sm:pb-20 lg:justify-center lg:pb-0">
        <div className="max-w-xl space-y-5 text-white">
          <div className="inline-flex items-center gap-2.5 bg-[var(--brand-magenta)] px-3.5 py-1.5 text-[10px] tracking-[0.26em] uppercase font-semibold">
            <span>{current.eyebrow}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] leading-[1.02] tracking-tight text-white">
            {current.title}
          </h1>

          <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
            {current.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={current.ctaHref}
              className="bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white px-7 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold inline-flex items-center gap-2 shadow-[var(--shadow-magenta)] transition-all"
            >
              {current.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={current.secondaryHref}
              className="bg-white/10 hover:bg-white hover:text-[var(--ink-primary)] backdrop-blur-sm border border-white/50 text-white px-7 py-3.5 text-xs tracking-[0.22em] uppercase font-medium transition-all"
            >
              {current.secondaryLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Slide Controls */}
      <div className="absolute z-20 bottom-6 left-4 right-4 sm:left-8 sm:right-8 mx-auto max-w-[var(--container-max)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`View slide ${idx + 1}: ${s.title}`}
              className={`h-1 transition-all cursor-pointer ${
                idx === active
                  ? 'w-12 bg-[var(--brand-magenta)]'
                  : 'w-6 bg-white/40 hover:bg-white/75'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActive((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous campaign slide"
            className="w-9 h-9 border border-white/35 bg-black/25 hover:bg-[var(--brand-magenta)] hover:border-[var(--brand-magenta)] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActive((prev) => (prev + 1) % slides.length)}
            aria-label="Next campaign slide"
            className="w-9 h-9 border border-white/35 bg-black/25 hover:bg-[var(--brand-magenta)] hover:border-[var(--brand-magenta)] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
