import React from 'react';
import { Sparkles } from 'lucide-react';

const ITEMS = [
  'CLOTHING • JEWELLERY • BAGS',
  'THE STATEMENT IS YOU',
  '18K ANTI-TARNISH PVD PLATING',
  'SIGNATURE CERISE GIFT PACKAGING',
  'HANDCRAFTED SILK-LINEN TAILORING',
  'MORE THAN A BAG',
];

export function MarqueeRibbon() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="bg-[var(--bg-obsidian)] text-[var(--ink-on-dark)] border-y border-white/10 py-3.5 overflow-hidden select-none">
      <div className="animate-marquee flex items-center gap-8">
        {repeated.map((text, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-8 font-editorial text-[11px] tracking-[0.28em] uppercase whitespace-nowrap"
          >
            <span>{text}</span>
            <Sparkles className="w-3.5 h-3.5 text-[var(--brand-magenta)]" />
          </span>
        ))}
      </div>
    </div>
  );
}
