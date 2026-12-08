import React from 'react';
import { Star } from 'lucide-react';
import type { Testimonial } from '@/types/store';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section className="py-16 sm:py-20 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 space-y-10">
        <div className="text-center space-y-2">
          <p className="font-editorial text-[11px] tracking-[0.28em] uppercase text-[var(--brand-magenta)]">
            CLIENT NOTES
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)]">
            Worn & Loved
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <blockquote
              key={t.id}
              className="bg-[var(--bg-ivory)] border border-[var(--border-hairline)] p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-[var(--brand-magenta)] text-[var(--brand-magenta)]"
                    />
                  ))}
                </div>
                <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <footer className="pt-4 border-t border-[var(--border-hairline)]">
                <p className="font-display text-lg text-[var(--ink-primary)]">
                  {t.author}{' '}
                  <span className="text-xs text-[var(--ink-muted)] font-sans">
                    • {t.location}
                  </span>
                </p>
                <p className="text-[11px] text-[var(--brand-magenta)] tracking-wide mt-0.5">
                  Verified: {t.verifiedPurchase}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
