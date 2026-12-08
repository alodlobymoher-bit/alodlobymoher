'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';
import { useStore } from '@/context/StoreContext';
import type { CurrencyCode } from '@/types/store';

const NAV_ITEMS = [
  {
    label: 'New Arrivals',
    href: '/shop?sort=newest',
    featuredTag: 'AUTUMN / CRUISE 26',
    links: [
      { label: 'All New Drops', href: '/shop?sort=newest' },
      { label: 'Signature Cerise Edit', href: '/shop?collection=Signature%20Magenta' },
      { label: 'Best Sellers', href: '/shop?badge=BESTSELLER' },
      { label: 'Limited Atelier', href: '/shop?badge=LIMITED' },
    ],
    previewImage: '/images/hero-apparel.jpg',
    previewCaption: 'The Statement Is You',
  },
  {
    label: 'Clothing',
    href: '/shop?category=clothing',
    featuredTag: 'EVOLVED HERITAGE TAILORING',
    links: [
      { label: 'All Clothing', href: '/shop?category=clothing' },
      { label: 'Co-ord Sets & Blazers', href: '/shop?category=clothing&collection=Signature' },
      { label: 'Draped Resort Dresses', href: '/shop?category=clothing&collection=Resort' },
      { label: 'Cocktail & Evening', href: '/shop?category=clothing&collection=Cocktail' },
    ],
    previewImage: '/images/cloth-coord-ivory.jpg',
    previewCaption: 'Alora Silk-Linen Wrap Co-ord',
  },
  {
    label: 'Jewellery',
    href: '/shop?category=jewellery',
    featuredTag: '18K PVD ANTI-TARNISH',
    links: [
      { label: 'All Jewellery', href: '/shop?category=jewellery' },
      { label: 'Waterproof Cuffs & Hoops', href: '/shop?category=jewellery&badge=ANTI-TARNISH' },
      { label: 'Baroque Pearl Edit', href: '/shop?category=jewellery&collection=Pearl' },
      { label: 'Statement Drops', href: '/shop?category=jewellery&collection=Conversation' },
    ],
    previewImage: '/images/hero-jewellery.jpg',
    previewCaption: 'Stacked With Elegance',
  },
  {
    label: 'Bags',
    href: '/shop?category=bags',
    featuredTag: 'MORE THAN A BAG',
    links: [
      { label: 'All Bags & Clutches', href: '/shop?category=bags' },
      { label: 'Mini Atelier Totes', href: '/shop?category=bags&collection=Signature' },
      { label: 'Evening Clutches', href: '/shop?category=bags&collection=Festive' },
      { label: 'Crescent Shoulder Bags', href: '/shop?category=bags&collection=Everyday' },
    ],
    previewImage: '/images/hero-bags.jpg',
    previewCaption: 'Cerise Signature Mini Tote',
  },
];

const ANNOUNCEMENTS = [
  'COMPLIMENTARY SIGNATURE CERISE GIFT PACKAGING ON EVERY ORDER',
  '10% OFF YOUR FIRST ATELIER DROP — CODE: ALODLO10',
  'EXPRESS INSURED SHIPPING ON ORDERS OVER ₹4,999',
  'WATERPROOF & ANTI-TARNISH 18K PVD JEWELLERY COLLECTION',
];

export function Navbar() {
  const { totalCartCount, wishlistIds, openCart, openSearch, currency, setCurrency } =
    useStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Luxury Announcement Bar — Signature Obsidian & Cerise Accent */}
      <div className="bg-[var(--bg-obsidian)] text-[var(--ink-on-dark)] px-4 py-2 text-center border-b border-white/10">
        <div className="mx-auto max-w-[var(--container-max)] flex items-center justify-between text-[11px] tracking-[0.2em] font-editorial uppercase">
          <span className="hidden md:inline-flex items-center gap-1.5 text-[var(--brand-magenta-soft)]">
            <Sparkles className="w-3 h-3" />
            HOUSE OF ALO DLO
          </span>
          <p className="mx-auto transition-opacity duration-500 truncate px-2">
            {ANNOUNCEMENTS[announcementIndex]}
          </p>
          <div className="hidden md:flex items-center gap-2">
            <label htmlFor="currency-select" className="sr-only">
              Select Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-[11px] tracking-[0.16em] uppercase text-[var(--ink-on-dark)] focus:outline-none cursor-pointer border border-white/20 px-2 py-0.5"
            >
              <option value="INR" className="bg-[#110c0f]">INR ₹</option>
              <option value="USD" className="bg-[#110c0f]">USD $</option>
              <option value="GBP" className="bg-[#110c0f]">GBP £</option>
              <option value="AED" className="bg-[#110c0f]">AED د.إ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div
        onMouseLeave={() => setActiveMega(null)}
        className={`relative transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[var(--bg-ivory)]/95 backdrop-blur-md border-[var(--border-hairline)] shadow-sm'
            : 'bg-[var(--bg-ivory)] border-[var(--border-hairline)]'
        }`}
      >
        <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search catalog"
              className="p-2 text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Desktop Primary Nav (Left) */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <div
                key={item.label}
                onMouseEnter={() => setActiveMega(item.label)}
                className="relative py-6"
              >
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-[12px] tracking-[0.18em] uppercase font-editorial text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors"
                >
                  {item.label}
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </Link>
              </div>
            ))}
          </nav>

          {/* Centered Brand Mark (Exact split AD / ALO DLO crest) */}
          <Link
            href="/"
            className="flex items-center justify-center group"
            aria-label="ALO DLO Home"
          >
            <AloDloLogo
              variant="lockup"
              tone="dark"
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/about"
              className="hidden xl:inline-block text-[12px] tracking-[0.18em] uppercase font-editorial text-[var(--ink-secondary)] hover:text-[var(--brand-magenta)] transition-colors"
            >
              The Atelier
            </Link>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search ALO DLO"
              className="hidden lg:inline-flex items-center gap-1.5 text-[12px] tracking-[0.16em] uppercase font-editorial text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 stroke-[1.75]" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex items-center gap-1 text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors p-1"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.75]" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 bg-[var(--ink-primary)] text-white text-[10px] leading-4 text-center rounded-full">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open Shopping Bag"
              className="relative inline-flex items-center gap-2 text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] transition-colors cursor-pointer p-1"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.75]" />
              <span className="hidden sm:inline text-[12px] tracking-[0.18em] uppercase font-editorial">
                Bag
              </span>
              <span
                className={`min-w-[20px] h-5 px-1.5 text-[10px] font-semibold leading-5 text-center rounded-full transition-colors ${
                  totalCartCount > 0
                    ? 'bg-[var(--brand-magenta)] text-white'
                    : 'bg-[var(--bg-cream)] text-[var(--ink-primary)]'
                }`}
              >
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Hover Mega-Menu */}
        {activeMega && (
          <div className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--bg-ivory)] border-b border-[var(--border-strong)] shadow-[var(--shadow-editorial)] animate-fade-up">
            {NAV_ITEMS.filter((item) => item.label === activeMega).map((item) => (
              <div
                key={item.label}
                className="mx-auto max-w-[var(--container-max)] px-8 py-8 grid grid-cols-12 gap-8 items-center"
              >
                <div className="col-span-4 space-y-4">
                  <p className="text-[10px] tracking-[0.26em] uppercase text-[var(--brand-magenta)] font-semibold">
                    {item.featuredTag}
                  </p>
                  <ul className="space-y-2.5">
                    {item.links.map((sub) => (
                      <li key={sub.label}>
                        <Link
                          href={sub.href}
                          onClick={() => setActiveMega(null)}
                          className="text-[15px] text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] hover:pl-1.5 transition-all inline-block"
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-4 border-l border-[var(--border-hairline)] pl-8 space-y-3">
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[var(--ink-muted)]">
                    CURATED OCCASIONS
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Cocktail', 'Everyday Luxury', 'Festive', 'Wedding Guest', 'Destination'].map(
                      (occ) => (
                        <Link
                          key={occ}
                          href={`/shop?collection=${encodeURIComponent(occ)}`}
                          onClick={() => setActiveMega(null)}
                          className="px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase border border-[var(--border-hairline)] hover:border-[var(--brand-magenta)] hover:text-[var(--brand-magenta)] transition-colors bg-[var(--bg-surface)]"
                        >
                          {occ}
                        </Link>
                      )
                    )}
                  </div>
                </div>

                <Link
                  href={item.href}
                  onClick={() => setActiveMega(null)}
                  className="col-span-4 group relative aspect-[16/9] overflow-hidden bg-[var(--bg-cream)]"
                >
                  <Image
                    src={item.previewImage}
                    alt={item.previewCaption}
                    fill
                    sizes="360px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                    <span className="font-display text-lg">{item.previewCaption}</span>
                    <span className="text-[10px] tracking-[0.22em] uppercase bg-[var(--brand-magenta)] px-2.5 py-1">
                      Shop
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[86%] max-w-sm bg-[var(--bg-ivory)] h-full flex flex-col justify-between p-6 overflow-y-auto shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                <AloDloLogo variant="wordmark" tone="dark" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-[var(--ink-primary)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-5">
                {NAV_ITEMS.map((item) => (
                  <div key={item.label} className="space-y-2 border-b border-[var(--border-hairline)] pb-4">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block font-display text-2xl text-[var(--ink-primary)]"
                    >
                      {item.label}
                    </Link>
                    <div className="flex flex-wrap gap-2">
                      {item.links.map((sub) => (
                        <Link
                          key={sub.label}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="text-xs text-[var(--ink-secondary)] hover:text-[var(--brand-magenta)] pr-2"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="block font-display text-2xl text-[var(--ink-primary)]"
                >
                  The Atelier Story
                </Link>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--border-hairline)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Currency
                </span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-1 text-xs uppercase"
                >
                  <option value="INR">INR ₹</option>
                  <option value="USD">USD $</option>
                  <option value="GBP">GBP £</option>
                  <option value="AED">AED د.إ</option>
                </select>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Complimentary signature cerise bag packaging with every order.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
