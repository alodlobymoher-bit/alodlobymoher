'use client';

import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { calculateCartSummary, type AppliedCoupon } from '@/lib/services/cartService';
import { postJson } from './postJson';
import { useCatalog } from './useCatalog';

export function useCartSummary(enabled = true) {
  const { cart, giftOptions } = useStore();
  const products = useCatalog(enabled);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const code = giftOptions.promoCode;

  useEffect(() => {
    setCouponError('');
    if (!enabled || !code) {
      setCoupon(null);
      return;
    }
    let live = true;
    postJson<AppliedCoupon>('/api/coupons/validate', { code })
      .then((result) => live && setCoupon(result))
      .catch((error: Error) => {
        if (!live) return;
        setCoupon(null);
        setCouponError(error.message);
      });
    return () => {
      live = false;
    };
  }, [code, enabled]);

  const summary = useMemo(() => calculateCartSummary(cart, products ?? [], coupon), [cart, products, coupon]);
  return { summary, coupon, couponError, loading: products === null };
}
