'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartGiftOptions, CartItem, CurrencyCode, Product } from '@/types/store';

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  cart: CartItem[];
  giftOptions: CartGiftOptions;
  setGiftOptions: React.Dispatch<React.SetStateAction<CartGiftOptions>>;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  totalCartCount: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  CART: 'alodlo_cart_v1',
  WISHLIST: 'alodlo_wishlist_v1',
  CURRENCY: 'alodlo_currency_v1',
  GIFT: 'alodlo_gift_v1',
};

const DEFAULT_GIFT_OPTIONS: CartGiftOptions = {
  includeSignatureBag: true,
  giftNote: '',
  promoCode: '',
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('INR');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [giftOptions, setGiftOptions] = useState<CartGiftOptions>(DEFAULT_GIFT_OPTIONS);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate client preferences and persisted bag from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWish = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      if (savedWish) setWishlistIds(JSON.parse(savedWish));

      const savedCurrency = localStorage.getItem(STORAGE_KEYS.CURRENCY) as CurrencyCode | null;
      if (savedCurrency && ['INR', 'USD', 'GBP', 'AED'].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }

      const savedGift = localStorage.getItem(STORAGE_KEYS.GIFT);
      if (savedGift) setGiftOptions(JSON.parse(savedGift));
    } catch {
      // Ignore malformed storage entries in preview mode
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
  }, [currency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.GIFT, JSON.stringify(giftOptions));
  }, [giftOptions, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const setCurrency = (c: CurrencyCode) => setCurrencyState(c);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from saved wardrobe' : 'Saved to your ALO DLO wishlist');
      return next;
    });
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const addToCart = (productId: string, variantId: string, quantity = 1) => {
    setCart((prev) => {
      const key = `${productId}::${variantId}`;
      const existing = prev.find((item) => item.cartItemId === key);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === key
            ? { ...item, quantity: Math.min(item.quantity + quantity, 10) }
            : item
        );
      }
      return [...prev, { cartItemId: key, productId, variantId, quantity }];
    });
    setIsCartOpen(true);
    showToast('Added to your signature ALO DLO bag');
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    currency,
    setCurrency,
    cart,
    giftOptions,
    setGiftOptions,
    wishlistIds,
    toggleWishlist,
    isWishlisted,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    isCartOpen,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    isSearchOpen,
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    quickViewProduct,
    openQuickView: (product) => setQuickViewProduct(product),
    closeQuickView: () => setQuickViewProduct(null),
    totalCartCount,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
