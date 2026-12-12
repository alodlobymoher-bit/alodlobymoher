/** Categories are managed in the admin panel, so any slug is valid. */
export type CategorySlug = string;

export type CollectionBadge = 'NEW DROP' | 'BESTSELLER' | 'LIMITED' | 'SIGNATURE' | 'ANTI-TARNISH';

export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'AED';

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  colorName: string;
  colorHex: string;
  size?: string;
  priceInr: number;
  compareAtInr?: number | null;
  stockCount: number;
  isDefault: boolean;
}

export interface ProductSpec {
  material: string;
  craftsmanship: string;
  care: string;
  dimensionsOrFit: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  categorySlug: CategorySlug;
  collectionTags: string[];
  occasionTags: string[];
  badge?: CollectionBadge | null;
  priceInr: number;
  compareAtInr?: number | null;
  isFeatured: boolean;
  isSpotlight: boolean;
  rating: number;
  reviewCount: number;
  specs: ProductSpec;
  images: ProductImage[];
  variants: ProductVariant[];
  pairWithIds: string[];
  createdAt: string;
}

export interface CategoryInfo {
  id: string;
  slug: CategorySlug;
  name: string;
  kicker: string;
  headline: string;
  description: string;
  heroImage: string;
  itemCountLabel: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageUrl: string;
  imageAlt: string;
  accentTone: 'magenta' | 'obsidian' | 'ivory';
}

export interface EditorialLook {
  id: string;
  museName: string;
  handle: string;
  city: string;
  occasion: string;
  quote: string;
  imageUrl: string;
  productIds: string[];
}

export interface Testimonial {
  id: string;
  author: string;
  location: string;
  verifiedPurchase: string;
  rating: number;
  quote: string;
  category: CategorySlug;
}

export interface JournalEntry {
  id: string;
  slug: string;
  tag: string;
  title: string;
  excerpt: string;
  readTime: string;
  imageUrl: string;
  publishedAt: string;
}

export interface ShoppableReel {
  id: string;
  title: string;
  handle: string;
  categoryLabel: string;
  durationLabel: string;
  viewsLabel: string;
  caption: string;
  coverImageUrl: string;
  frames: string[];
  featuredProductId: string;
  taggedProductIds: string[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartGiftOptions {
  includeSignatureBag: boolean;
  giftNote: string;
  promoCode: string;
}
