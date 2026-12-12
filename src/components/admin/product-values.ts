import type { UploadedImage } from './upload';

export interface VariantValues {
  key: string;
  id?: string;
  sku: string;
  label: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceInr: string;
  compareAtInr: string;
  stockCount: string;
  originalStock?: number;
  isDefault: boolean;
}

export interface ProductValues {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryId: string;
  collectionTags: string;
  occasionTags: string;
  badge: string;
  priceInr: string;
  compareAtInr: string;
  isFeatured: boolean;
  isSpotlight: boolean;
  rating: string;
  reviewCount: string;
  material: string;
  craftsmanship: string;
  care: string;
  dimensionsOrFit: string;
  pairWithIds: string[];
  status: string;
  images: UploadedImage[];
  variants: VariantValues[];
}

export const blankVariant = (isDefault = false): VariantValues => ({
  key: Math.random().toString(36).slice(2),
  sku: '',
  label: '',
  colorName: '',
  colorHex: '#000000',
  size: '',
  priceInr: '',
  compareAtInr: '',
  stockCount: '0',
  isDefault,
});
