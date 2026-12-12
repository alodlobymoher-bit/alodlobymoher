/** Shared by the bag (display) and the server (what is actually charged). */
export const FREE_SHIPPING_THRESHOLD_INR = 4999;
export const SHIPPING_FEE_INR = 250;
export const MAX_QTY_PER_LINE = 10;
export const MAX_CART_LINES = 20;
export const LOW_STOCK_THRESHOLD = 5;

export function computeTotals(subtotalInr: number, percentOff: number) {
  const discountInr = percentOff > 0 ? Math.round((subtotalInr * percentOff) / 100) : 0;
  const afterDiscount = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD_INR ? 0 : SHIPPING_FEE_INR;
  return { discountInr, afterDiscount, shippingInr, totalInr: afterDiscount + shippingInr };
}

export function formatOrderNumber(seq: number): string {
  return `AD-${100000 + seq}`;
}
