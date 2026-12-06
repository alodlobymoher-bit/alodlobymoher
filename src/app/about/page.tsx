import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';

export default function AboutPage() {
  return (
    <div className="bg-[var(--bg-ivory)] min-h-screen">
      {/* Top Signature Hero */}
      <section className="bg-[var(--brand-magenta)] text-white py-20 sm:py-26">
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 bg-[var(--bg-obsidian)] px-4 py-1.5 text-[10px] tracking-[0.28em] uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
              HOUSE OF ALO DLO
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] leading-[1.04]">
              Quiet Heritage Meets Electric Poise.
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
              Founded as a tri-pillar house spanning fluid contemporary clothing, waterproof 18K anti-tarnish jewellery, and structured artisanal bags, ALO DLO exists for the woman who dresses intentionally—pairing natural textiles with bold finishing statements.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="bg-[var(--bg-obsidian)] hover:bg-white hover:text-[var(--ink-primary)] text-white px-8 py-4 text-xs tracking-[0.22em] uppercase font-semibold inline-flex items-center gap-2 transition-colors"
              >
                Explore All Collections
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="relative bg-[var(--bg-obsidian)] p-10 sm:p-14 border border-white/20 shadow-2xl text-center space-y-6 max-w-md w-full">
              <div className="mx-auto w-48 h-40 bg-[var(--brand-magenta)] flex items-center justify-center relative shadow-2xl">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-16 h-6 border-4 border-[#110c0f] rounded-t-full" />
                <AloDloLogo variant="monogram" tone="dark" className="h-20" />
              </div>
              <div className="space-y-1">
                <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta-soft)]">
                  THE SIGNATURE MARK
                </p>
                <p className="font-display text-2xl text-white">
                  Split Serif AD Crest
                </p>
                <p className="text-xs text-white/75 leading-relaxed">
                  Inspired by our glossy cerise boutique carrier and obsidian woven cords—classic Didone serif form sliced by modern minimalist clarity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars Deep Dive */}
      <section className="py-16 sm:py-24 mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative aspect-[4/3] bg-[var(--bg-cream)] overflow-hidden">
            <Image
              src="/images/atelier-packaging.jpg"
              alt="ALO DLO signature cerise gift bag, cotton dust pouch, and velvet jewellery bag"
              fill
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="font-editorial text-[11px] tracking-[0.26em] uppercase text-[var(--brand-magenta)]">
              THE UNBOXING RITUAL
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)]">
              Designed To Be Kept, Not Discarded.
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              From breathable cotton dust bags that preserve your leather totes and tailored silks, to velvet-lined jewellery pouches and heavyweight glossy cerise carriers, our packaging makes every doorstep delivery feel like stepping out of our flagship boutique.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--border-hairline)]">
              <div>
                <p className="font-display text-2xl text-[var(--brand-magenta)]">316L</p>
                <p className="text-xs text-[var(--ink-secondary)]">Waterproof PVD Steel</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--brand-magenta)]">100%</p>
                <p className="text-xs text-[var(--ink-secondary)]">Natural Silk & Cotton</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--brand-magenta)]">14 Days</p>
                <p className="text-xs text-[var(--ink-secondary)]">Hassle-Free Exchanges</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
