import { computeTotals, FREE_SHIPPING_THRESHOLD_INR } from '@/lib/pricing';
import type { CartItem, Product, ProductVariant } from '@/types/store';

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

export interface AppliedCoupon {
  code: string;
  percentOff: number;
  label: string;
}

/** Display only. The server recalculates every figure when the order is placed. */
export function calculateCartSummary(
  cartItems: CartItem[],
  products: Product[],
  coupon: AppliedCoupon | null
): CartSummary {
  const lines: HydratedCartLine[] = [];

  for (const item of cartItems) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === item.variantId);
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
  const { discountInr, afterDiscount, shippingInr, totalInr } = computeTotals(subtotalInr, coupon?.percentOff ?? 0);
  const threshold = FREE_SHIPPING_THRESHOLD_INR;
  const amountToFreeShippingInr = Math.max(0, threshold - afterDiscount);
  const freeShippingProgressPercent = Math.min(100, Math.round((afterDiscount / threshold) * 100));

  return {
    lines,
    subtotalInr,
    discountInr,
    shippingInr,
    totalInr,
    freeShippingProgressPercent,
    amountToFreeShippingInr,
    appliedPromoLabel: coupon?.label ?? null,
  };
}
