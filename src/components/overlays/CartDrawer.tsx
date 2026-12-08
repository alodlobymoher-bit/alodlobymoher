'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AloDloLogo } from '@/components/brand/AloDloLogo';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/lib/format';
import { calculateCartSummary } from '@/lib/services/cartService';

export function CartDrawer() {
  const {
    cart,
    currency,
    giftOptions,
    setGiftOptions,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(giftOptions.promoCode);
  const [orderCompletedRef, setOrderCompletedRef] = useState<string | null>(null);

  const summary = useMemo(
    () => calculateCartSummary(cart, giftOptions),
    [cart, giftOptions]
  );

  if (!isCartOpen) return null;

  const handleApplyPromo = (code?: string) => {
    const target = (code ?? promoInput).trim().toUpperCase();
    setGiftOptions((prev) => ({ ...prev, promoCode: target }));
    setPromoInput(target);
    if (target === 'ALODLO10' || target === 'REINE15') {
      showToast(`Applied atelier code ${target}`);
    } else if (target) {
      showToast('Try code ALODLO10 or REINE15');
    }
  };

  const handleSimulateCheckout = () => {
    const refId = `AD-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderCompletedRef(refId);
    clearCart();
  };

  const handleClose = () => {
    setOrderCompletedRef(null);
    closeCart();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-md bg-[var(--bg-ivory)] h-full flex flex-col shadow-2xl border-l border-[var(--border-hairline)]">
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4.5 h-4.5 text-[var(--brand-magenta)]" />
            <h2 className="font-display text-xl text-[var(--ink-primary)]">
              Your Atelier Bag
            </h2>
            <span className="text-xs px-2 py-0.5 bg-[var(--bg-blush)] text-[var(--brand-magenta)] font-semibold rounded-full">
              {summary.lines.reduce((s, l) => s + l.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Meter */}
        {!orderCompletedRef && (
          <div className="px-6 py-3 bg-[var(--bg-cream)] border-b border-[var(--border-hairline)] space-y-1.5">
            <p className="text-xs text-[var(--ink-primary)]">
              {summary.amountToFreeShippingInr === 0 && summary.subtotalInr > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-magenta)]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Complimentary Insured Express Shipping Unlocked
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong>{formatPrice(summary.amountToFreeShippingInr, currency)}</strong>{' '}
                  more for complimentary insured express delivery
                </span>
              )}
            </p>
            <div className="w-full h-1.5 bg-black/10 overflow-hidden">
              <div
                className="h-full bg-[var(--brand-magenta)] transition-all duration-500"
                style={{ width: `${summary.freeShippingProgressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto thin-scrollbar px-6 py-5 space-y-6">
          {orderCompletedRef ? (
            <div className="py-10 text-center space-y-5 animate-fade-up">
              <div className="w-16 h-16 mx-auto bg-[var(--bg-blush)] rounded-full flex items-center justify-center text-[var(--brand-magenta)]">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[var(--brand-magenta)] font-semibold">
                  ORDER PREVIEW CONFIRMED
                </p>
                <h3 className="font-display text-3xl text-[var(--ink-primary)]">
                  Thank You, Muse.
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] max-w-xs mx-auto leading-relaxed">
                  Reservation <strong className="text-[var(--ink-primary)]">{orderCompletedRef}</strong> is wrapped in our signature cerise carrier bag and ready in UI Preview mode.
                </p>
              </div>
              <div className="bg-[var(--brand-magenta)] text-white p-5 mx-auto max-w-xs shadow-[var(--shadow-magenta)] space-y-3">
                <AloDloLogo variant="monogram" tone="dark" className="h-12 mx-auto" />
                <p className="text-[11px] tracking-[0.18em] uppercase text-white/90">
                  Wrapped With Complimentary Ribbon & Velvet Dust Pouch
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="inline-block bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white px-8 py-3 text-xs tracking-[0.22em] uppercase transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : summary.lines.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <div className="w-20 h-24 mx-auto bg-[var(--brand-magenta)] flex items-center justify-center shadow-[var(--shadow-magenta)] relative">
                <span className="absolute -top-3 w-8 h-5 border-2 border-[var(--bg-obsidian)] rounded-t-full" />
                <AloDloLogo variant="monogram" tone="dark" className="h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl text-[var(--ink-primary)]">
                  Your Signature Bag Awaits
                </h3>
                <p className="text-xs text-[var(--ink-secondary)] max-w-xs mx-auto leading-relaxed">
                  Explore fluid tailoring, anti-tarnish 18K jewellery, and sculpted leather totes.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {[
                  { label: 'Clothing', href: '/shop?category=clothing' },
                  { label: 'Jewellery', href: '/shop?category=jewellery' },
                  { label: 'Bags', href: '/shop?category=bags' },
                ].map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    onClick={handleClose}
                    className="px-4 py-2 border border-[var(--border-strong)] hover:border-[var(--brand-magenta)] hover:text-[var(--brand-magenta)] text-xs tracking-[0.18em] uppercase transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <div className="divide-y divide-[var(--border-hairline)]">
                {summary.lines.map((line) => (
                  <div key={line.cartItemId} className="py-4 first:pt-0 flex gap-4">
                    <Link
                      href={`/product/${line.product.slug}`}
                      onClick={handleClose}
                      className="relative w-20 h-26 bg-[var(--bg-cream)] shrink-0 overflow-hidden"
                    >
                      {line.product.images[0] && (
                        <Image
                          src={line.product.images[0].url}
                          alt={line.product.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${line.product.slug}`}
                            onClick={handleClose}
                            className="font-display text-base text-[var(--ink-primary)] hover:text-[var(--brand-magenta)] leading-snug line-clamp-1"
                          >
                            {line.product.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(line.cartItemId)}
                            aria-label={`Remove ${line.product.title}`}
                            className="text-[var(--ink-muted)] hover:text-[var(--brand-magenta)] p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                          {line.variant.label}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(line.cartItemId, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 hover:bg-[var(--bg-cream)] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-medium">{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(line.cartItemId, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 hover:bg-[var(--bg-cream)] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[var(--ink-primary)]">
                          {formatPrice(line.lineTotalInr, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Signature ALO DLO Cerise Bag Packaging Toggle */}
              <div className="border border-[var(--brand-magenta-border)] bg-[var(--bg-blush)]/65 p-4 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftOptions.includeSignatureBag}
                    onChange={(e) =>
                      setGiftOptions((prev) => ({
                        ...prev,
                        includeSignatureBag: e.target.checked,
                      }))
                    }
                    className="mt-1 accent-[var(--brand-magenta)] w-4 h-4"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-[var(--brand-magenta)]" />
                        Signature Cerise Carrier & Pouch
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-[var(--brand-magenta)]">
                        Free
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                      Includes glossy ALO DLO cerise carrier bag with black cord handles, dust bag & blush tissue.
                    </p>
                  </div>
                </label>

                <input
                  type="text"
                  value={giftOptions.giftNote}
                  onChange={(e) =>
                    setGiftOptions((prev) => ({ ...prev, giftNote: e.target.value }))
                  }
                  placeholder="Optional handwritten gift card message..."
                  className="w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2 text-xs focus:outline-none focus:border-[var(--brand-magenta)]"
                />
              </div>

              {/* Promo Code Box */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Atelier Code (e.g. ALODLO10)"
                      className="w-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] pl-9 pr-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-[var(--brand-magenta)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="bg-[var(--bg-obsidian)] hover:bg-[var(--brand-magenta)] text-white px-4 py-2 text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                  <span>Available:</span>
                  <button
                    type="button"
                    onClick={() => handleApplyPromo('ALODLO10')}
                    className="underline hover:text-[var(--brand-magenta)] cursor-pointer"
                  >
                    ALODLO10 (10% off)
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => handleApplyPromo('REINE15')}
                    className="underline hover:text-[var(--brand-magenta)] cursor-pointer"
                  >
                    REINE15 (15% off)
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer Totals & Checkout */}
        {summary.lines.length > 0 && !orderCompletedRef && (
          <div className="p-6 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>Subtotal</span>
                <span>{formatPrice(summary.subtotalInr, currency)}</span>
              </div>
              {summary.discountInr > 0 && (
                <div className="flex justify-between text-[var(--brand-magenta)] font-medium">
                  <span>{summary.appliedPromoLabel}</span>
                  <span>-{formatPrice(summary.discountInr, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>Insured Express Shipping</span>
                <span>
                  {summary.shippingInr === 0
                    ? 'Complimentary'
                    : formatPrice(summary.shippingInr, currency)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[var(--ink-primary)] pt-2 border-t border-[var(--border-hairline)]">
                <span>Estimated Total</span>
                <span>{formatPrice(summary.totalInr, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulateCheckout}
              className="w-full bg-[var(--brand-magenta)] hover:bg-[var(--brand-magenta-deep)] text-white py-3.5 text-xs tracking-[0.24em] uppercase font-semibold shadow-[var(--shadow-magenta)] transition-all cursor-pointer"
            >
              Proceed to Atelier Checkout
            </button>
            <p className="text-[10px] text-center text-[var(--ink-muted)] tracking-wide">
              Frontend UI Preview • Complimentary luxury packaging & easy 14-day exchanges
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
