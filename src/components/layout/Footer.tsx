'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Instagram, Mail, Phone } from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';
import { postJson } from '@/lib/client/postJson';
import { SITE_CONFIG } from '@/lib/env';
import { useStore } from '@/context/StoreContext';

export function Footer() {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    postJson('/api/newsletter', { email })
      .then(() => {
        setSubscribed(true);
        setEmail('');
        showToast('Welcome to Club ALO DLO — Enjoy 10% off with code ALODLO10');
      })
      .catch((error: Error) => showToast(error.message));
  };

  return (
    <footer className="bg-[var(--bg-obsidian)] text-[var(--ink-on-dark)] border-t border-white/10">
      {/* Top Signature Magenta Ribbon */}
      <div className="h-1.5 w-full bg-[var(--brand-magenta)]" />

      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <AloDloLogo variant="lockup" tone="light" />
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Evolved heritage tailoring, anti-tarnish 18K sculptural jewellery, and
              architectural bags crafted for the woman who dresses as the statement.
            </p>
            <div className="flex items-center gap-4 pt-2 text-xs tracking-[0.16em] uppercase text-[var(--brand-magenta-soft)]">
              <span>{SITE_CONFIG.atelierLocation}</span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-editorial text-[11px] tracking-[0.24em] uppercase text-white/50">
                Shop Categories
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/shop" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    All Curated Pieces
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=clothing" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Clothing & Co-ords
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=jewellery" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Anti-Tarnish Jewellery
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=bags" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Bags & Evening Clutches
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Saved Wardrobe
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-editorial text-[11px] tracking-[0.24em] uppercase text-white/50">
                The Atelier
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link href="/about" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Our Story & Packaging
                  </Link>
                </li>
                <li>
                  <Link href="/shop?badge=SIGNATURE" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    Signature Cerise Edit
                  </Link>
                </li>
                <li>
                  <Link href="/shop?badge=ANTI-TARNISH" className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                    18K PVD Care Guide
                  </Link>
                </li>
                <li className="flex items-center gap-2 text-white/70">
                  <Phone className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
                  <span>{SITE_CONFIG.supportPhone}</span>
                </li>
                <li className="flex items-center gap-2 text-white/70">
                  <Mail className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
                  <span>{SITE_CONFIG.supportEmail}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Club */}
          <div className="lg:col-span-4 space-y-4">
            <p className="font-editorial text-[11px] tracking-[0.24em] uppercase text-[var(--brand-magenta-soft)]">
              CLUB ALO DLO • PRIVATE TRUNK SHOWS
            </p>
            <h3 className="font-display text-2xl text-white">
              Unlock 10% off your first statement order.
            </h3>
            <p className="text-xs text-white/65 leading-relaxed">
              Early access to numbered capsule drops, bespoke styling notes, and atelier invitations.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2.5 bg-white/10 border border-[var(--brand-magenta)] px-4 py-3 text-sm text-white">
                <Check className="w-4 h-4 text-[var(--brand-magenta-soft)]" />
                <span>
                  Subscribed! Use code <strong className="tracking-wider">ALODLO10</strong> in your bag.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for ALO DLO newsletter"
                  className="flex-1 bg-white/5 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[var(--brand-magenta)]"
                />
                <button
                  type="submit"
                  className="bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white px-5 py-3 text-xs tracking-[0.2em] uppercase font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Join
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} ALO DLO ATELIER. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-white/70">
              <Instagram className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
              {SITE_CONFIG.instagramHandle}
            </span>
            <span>Handcrafted in India • Shipped Worldwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
