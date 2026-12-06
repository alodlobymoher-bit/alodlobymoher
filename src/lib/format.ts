import type { CurrencyCode } from '@/types/store';

const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; rateFromInr: number; locale: string }
> = {
  INR: { symbol: '₹', rateFromInr: 1, locale: 'en-IN' },
  USD: { symbol: '$', rateFromInr: 0.0118, locale: 'en-US' },
  GBP: { symbol: '£', rateFromInr: 0.0093, locale: 'en-GB' },
  AED: { symbol: 'AED ', rateFromInr: 0.0434, locale: 'en-AE' },
};

export function formatPrice(amountInr: number, currency: CurrencyCode = 'INR'): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted = Math.round(amountInr * cfg.rateFromInr);
  const formatted = new Intl.NumberFormat(cfg.locale).format(converted);
  return `${cfg.symbol}${formatted}`;
}

export function calcDiscountPercent(priceInr: number, compareAtInr?: number | null): number | null {
  if (!compareAtInr || compareAtInr <= priceInr) return null;
  return Math.round(((compareAtInr - priceInr) / compareAtInr) * 100);
}
