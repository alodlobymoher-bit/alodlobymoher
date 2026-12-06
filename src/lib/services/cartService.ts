import { SITE_CONFIG } from '@/lib/env';
import { PRODUCT_FIXTURES } from '@/lib/fixtures/catalog';
import type { CartGiftOptions, CartItem, Product, ProductVariant } from '@/types/store';

export interface HydratedCartLine {
  cartItemId: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
  lineTotalInr: number;
}

export interface CartSummary {
  lines: HydratedCartLine[];
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  freeShippingProgressPercent: number;
  amountToFreeShippingInr: number;
  appliedPromoLabel: string | null;
}

const VALID_PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  ALODLO10: { discountRate: 0.1, label: '10% Atelier Welcome' },
  REINE15: { discountRate: 0.15, label: '15% Statement Edit' },
};

export function calculateCartSummary(
  cartItems: CartItem[],
  giftOptions: CartGiftOptions
): CartSummary {
  const lines: HydratedCartLine[] = [];

  for (const item of cartItems) {
    const product = PRODUCT_FIXTURES.find((p) => p.id === item.productId);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant) continue;

    lines.push({
      cartItemId: item.cartItemId,
      product,
      variant,
      quantity: item.quantity,
      lineTotalInr: variant.priceInr * item.quantity,
    });
  }

  const subtotalInr = lines.reduce((sum, l) => sum + l.lineTotalInr, 0);
  const codeKey = giftOptions.promoCode.trim().toUpperCase();
  const promo = VALID_PROMO_CODES[codeKey] ?? null;
  const discountInr = promo ? Math.round(subtotalInr * promo.discountRate) : 0;
  const afterDiscount = Math.max(0, subtotalInr - discountInr);

  const threshold = SITE_CONFIG.freeShippingThresholdInr;
  const shippingInr = afterDiscount === 0 || afterDiscount >= threshold ? 0 : 250;
  const amountToFreeShippingInr = Math.max(0, threshold - afterDiscount);
  const freeShippingProgressPercent = Math.min(
    100,
    Math.round((afterDiscount / threshold) * 100)
  );

  return {
    lines,
    subtotalInr,
    discountInr,
    shippingInr,
    totalInr: afterDiscount + shippingInr,
    freeShippingProgressPercent,
    amountToFreeShippingInr,
    appliedPromoLabel: promo ? promo.label : null,
  };
}
