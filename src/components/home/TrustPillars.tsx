import React from 'react';
import { Droplets, Feather, Gift, ShieldCheck } from 'lucide-react';

const PILLARS = [
  {
    icon: Droplets,
    kicker: 'JEWELLERY PROMISE',
    title: 'Waterproof & Anti-Tarnish',
    body: 'Crafted from hypoallergenic 316L stainless steel with thick 18K PVD gold plating that stays radiant through showers and coastal humidity.',
  },
  {
    icon: Feather,
    kicker: 'APPAREL CRAFT',
    title: 'Natural Heritage Weaves',
    body: 'Mulberry silk-linen blends, cotton micro-velvet, and bias-draped crepes cut for breathability and clean architectural fall.',
  },
  {
    icon: ShieldCheck,
    kicker: 'ATELIER BAGS',
    title: 'Structured Full-Grain Leather',
    body: 'Sculpted top-handle silhouettes, woven metallic clutches, and bespoke brushed brass hardware lined in protective suede.',
  },
  {
    icon: Gift,
    kicker: 'THE UNBOXING',
    title: 'Signature Cerise Packaging',
    body: 'Every parcel ships inside our iconic glossy cerise ALO DLO carrier bag with braided cords, dust pouches, and satin ribbons.',
  },
];

export function TrustPillars() {
  return (
    <section className="py-16 sm:py-20 bg-[var(--bg-cream)] border-y border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
            THE ALO DLO STANDARD
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)]">
            Crafted Without Compromise
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-[var(--bg-surface)] p-7 border border-[var(--border-hairline)] hover:border-[var(--brand-magenta)] transition-colors space-y-3"
              >
                <div className="w-11 h-11 bg-[var(--bg-blush)] text-[var(--brand-magenta)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--ink-muted)] font-editorial">
                  {pillar.kicker}
                </p>
                <h3 className="font-display text-xl text-[var(--ink-primary)]">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
