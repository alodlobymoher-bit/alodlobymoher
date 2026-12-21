'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';
import { postJson } from '@/lib/client/postJson';
import { instagramHref, telHref, whatsappHref, type StoreSettings } from '@/lib/store-settings';
import { useStore } from '@/context/StoreContext';

const FOOTER_POLICY_LINKS = [
  { href: '/contact', label: 'Contact Us' },
  { href: '/policies/shipping', label: 'Shipping Policy' },
  { href: '/policies/returns', label: 'Returns & Exchanges' },
  { href: '/policies/privacy', label: 'Privacy Policy' },
  { href: '/policies/terms', label: 'Terms & Conditions' },
];

export function Footer({ settings }: { settings: StoreSettings }) {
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
          <div className="lg:col-span-3 space-y-5">
            <AloDloLogo variant="lockup" tone="light" />
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Evolved heritage tailoring, anti-tarnish 18K sculptural jewellery, and
              architectural bags crafted for the woman who dresses as the statement.
            </p>
            {settings.locationLine && (
              <div className="flex items-center gap-4 pt-2 text-xs tracking-[0.16em] uppercase text-[var(--brand-magenta-soft)]">
                <span>{settings.locationLine}</span>
              </div>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8">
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
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-editorial text-[11px] tracking-[0.24em] uppercase text-white/50">
                Customer Care
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                {FOOTER_POLICY_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="hover:text-[var(--brand-magenta-soft)] transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
                {settings.supportPhone && (
                  <li>
                    <a href={telHref(settings.supportPhone)} className="flex items-center gap-2 text-white/70 hover:text-[var(--brand-magenta-soft)] transition-colors">
                      <Phone className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
                      <span>{settings.supportPhone}</span>
                    </a>
                  </li>
                )}
                {settings.whatsappNumber && (
                  <li>
                    <a href={whatsappHref(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/70 hover:text-[var(--brand-magenta-soft)] transition-colors">
                      <MessageCircle className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
                      <span>WhatsApp us</span>
                    </a>
                  </li>
                )}
                {settings.supportEmail && (
                  <li>
                    <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-2 text-white/70 hover:text-[var(--brand-magenta-soft)] transition-colors break-all">
                      <Mail className="w-3.5 h-3.5 shrink-0 text-[var(--brand-magenta-soft)]" />
                      <span>{settings.supportEmail}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Newsletter Club */}
          <div className="lg:col-span-3 space-y-4">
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
          <p>© {new Date().getFullYear()} {settings.businessName || 'ALO DLO'}. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            {settings.instagramHandle && (
              <a href={instagramHref(settings.instagramHandle)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-white/70 hover:text-[var(--brand-magenta-soft)] transition-colors">
                <Instagram className="w-3.5 h-3.5 text-[var(--brand-magenta-soft)]" />
                @{settings.instagramHandle}
              </a>
            )}
            <span>Handcrafted in India • Shipping across India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
