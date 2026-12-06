import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';

/**
 * Signature Cerise Color-Blocked Editorial Section inspired by House of Reine's
 * unapologetic hot-pink glamour paired with the attached ALO DLO shopping bag aesthetic.
 */
export function CeriseEditorialBand() {
  return (
    <section className="relative overflow-hidden bg-[var(--brand-magenta)] text-white py-18 sm:py-24">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Storytelling */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 bg-[var(--bg-obsidian)] text-white px-4 py-1.5 text-[10px] tracking-[0.28em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
            THE SIGNATURE CARRIER & HOUSE PALETTE
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.03] text-white">
            Unapologetic Cerise.
            <br />
            <span className="italic font-normal text-[#FFE2F1]">Anchored in Obsidian.</span>
          </h2>

          <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-lg">
            Every ALO DLO creation—whether a silk-linen co-ord, a waterproof 18K cuff, or an architectural mini tote—arrives wrapped in our signature high-gloss electric cerise carrier bag finished with braided obsidian handles. Designed to be carried long after unboxing.
          </p>

          {/* Stylized Visual Bag Card echoing the user's attached bag photo */}
          <div className="bg-[var(--bg-obsidian)]/95 p-6 border border-white/15 flex flex-col sm:flex-row items-center gap-6 max-w-lg">
            <div className="relative w-32 h-28 bg-[var(--brand-magenta)] flex items-center justify-center shrink-0 shadow-xl">
              {/* Woven cord handle representation */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-12 h-5 border-[3px] border-[#110c0f] rounded-t-full" />
              <AloDloLogo variant="monogram" tone="dark" className="h-14" />
            </div>
            <div className="space-y-1.5 text-center sm:text-left">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta-soft)] font-semibold">
                COMPLIMENTARY ATELIER RITUAL
              </p>
              <p className="font-display text-xl text-white">
                The AD Signature Carrier
              </p>
              <p className="text-xs text-white/75 leading-relaxed">
                Paired with cotton dust bags, velvet jewellery pouches, and custom gift notes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/shop?category=bags"
              className="bg-[var(--bg-obsidian)] hover:bg-white hover:text-[var(--ink-primary)] text-white px-7 py-3.5 text-xs tracking-[0.22em] uppercase font-semibold inline-flex items-center gap-2 transition-colors"
            >
              Shop Bags & Clutches
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/about"
              className="border border-white/70 hover:bg-white hover:text-[var(--ink-primary)] text-white px-7 py-3.5 text-xs tracking-[0.22em] uppercase font-medium transition-colors"
            >
              Discover The Atelier
            </Link>
          </div>
        </div>

        {/* Right Asymmetrical Editorial Collage (House of Reine style) */}
        <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
          <div className="col-span-7 relative aspect-[3/4] overflow-hidden shadow-2xl border-4 border-white/25">
            <Image
              src="/images/atelier-packaging.jpg"
              alt="Signature glossy cerise pink ALO DLO gift carrier with dust bag and velvet pouch"
              fill
              sizes="(max-width: 1024px) 60vw, 380px"
              className="object-cover"
            />
          </div>
          <div className="col-span-5 space-y-4">
            <Link
              href="/shop?collection=Conversation"
              className="group block relative aspect-[3/4] overflow-hidden shadow-xl border-4 border-white/25"
            >
              <Image
                src="https://plus.unsplash.com/premium_photo-1681276170281-cf50a487a1b7?auto=format&fit=crop&w=800&q=85"
                alt="Statement 18K gold earrings"
                fill
                sizes="240px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-[9px] tracking-[0.2em] uppercase text-[var(--brand-magenta-soft)]">
                  CONVERSATION STARTERS
                </p>
                <p className="font-display text-base">Statement Earrings →</p>
              </div>
            </Link>

            <Link
              href="/shop?category=bags"
              className="block bg-[var(--bg-ivory)] text-[var(--ink-primary)] p-5 shadow-xl space-y-1.5 hover:bg-[var(--bg-obsidian)] hover:text-white transition-colors"
            >
              <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--brand-magenta)] font-semibold">
                MORE THAN A BAG
              </p>
              <p className="font-display text-xl">
                Sculpted Totes & Evening Clutches
              </p>
              <p className="text-xs opacity-75">Explore 5 artisanal silhouettes →</p>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
