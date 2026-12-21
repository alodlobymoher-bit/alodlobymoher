import 'server-only';
import { z } from 'zod';
import { MAX_CART_LINES, MAX_QTY_PER_LINE } from '@/lib/pricing';
import { cloudinaryCloudName } from './cloudinary';

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => z.string().trim().min(1, 'This field is required.').max(max);
const email = z.string().trim().toLowerCase().email('Enter a valid email address.').max(200);
const slug = z
  .string()
  .trim()
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only.');

/** Only our own assets: bundled images, our Cloudinary account, and the sample Unsplash shots. */
export function isAllowedImageUrl(url: string): boolean {
  if (/^\/images\/[\w./-]+$/.test(url) && !url.includes('..')) return true;
  const cloud = cloudinaryCloudName();
  if (cloud && url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`)) return true;
  return /^https:\/\/(images|plus)\.unsplash\.com\//.test(url);
}

const imageUrl = z.string().max(600).refine(isAllowedImageUrl, 'Upload the image instead of pasting a link.');

export const emailSchema = z.object({ email });

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'Use at least 10 characters.').max(200),
});

export const couponSchema = z.object({ code: required(30).transform((v) => v.toUpperCase()) });

export const checkoutSchema = z.object({
  idempotencyKey: z.string().uuid(),
  items: z
    .array(
      z.object({
        variantId: required(80),
        quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
      })
    )
    .min(1, 'Your bag is empty.')
    .max(MAX_CART_LINES),
  email,
  name: required(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{8,16}$/, 'Enter a valid phone number.'),
  line1: required(200),
  line2: text(200).default(''),
  city: required(80),
  state: required(80),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a 6-digit PIN code.'),
  couponCode: text(30).default(''),
  includeSignatureBag: z.boolean().default(true),
  giftNote: text(300).default(''),
});

export const verifyPaymentSchema = z.object({
  token: required(80),
  razorpay_order_id: required(80),
  razorpay_payment_id: required(80),
  razorpay_signature: required(200),
});

export const categorySchema = z.object({
  name: required(60),
  slug,
  kicker: text(80).default(''),
  headline: text(120).default(''),
  description: text(600).default(''),
  heroImage: z.union([z.literal(''), imageUrl]).default(''),
  heroImageId: text(200).nullable().default(null),
  countNoun: text(40).default('Pieces'),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

const price = z.number().int('Use whole rupees.').min(1).max(10_000_000);
const tags = z.array(required(40)).max(20).default([]);

const variantSchema = z.object({
  id: z.string().max(80).optional(),
  sku: required(60),
  label: required(80),
  colorName: text(60).default(''),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB colour.').default('#000000'),
  size: text(20).nullable().default(null),
  priceInr: price,
  compareAtInr: price.nullable().default(null),
  stockCount: z.number().int().min(0).max(100_000),
  /** Stock the editor started from, so a sale made meanwhile is not overwritten. */
  originalStock: z.number().int().min(0).optional(),
  isDefault: z.boolean().default(false),
});

export const productSchema = z
  .object({
    title: required(120),
    slug,
    subtitle: text(200).default(''),
    description: text(4000).default(''),
    categoryId: required(80),
    collectionTags: tags,
    occasionTags: tags,
    badge: z.enum(['NEW DROP', 'BESTSELLER', 'LIMITED', 'SIGNATURE', 'ANTI-TARNISH']).nullable().default(null),
    priceInr: price,
    compareAtInr: price.nullable().default(null),
    isFeatured: z.boolean().default(false),
    isSpotlight: z.boolean().default(false),
    rating: z.number().min(0).max(5).default(0),
    reviewCount: z.number().int().min(0).default(0),
    material: text(400).default(''),
    craftsmanship: text(400).default(''),
    care: text(400).default(''),
    dimensionsOrFit: text(400).default(''),
    pairWithIds: z.array(required(80)).max(4).default([]),
    status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('ACTIVE'),
    images: z
      .array(z.object({ url: imageUrl, publicId: text(200).nullable().default(null), alt: text(200).default('') }))
      .min(1, 'Add at least one image.')
      .max(8),
    variants: z.array(variantSchema).min(1, 'Add at least one variant.').max(40),
  })
  .refine((p) => new Set(p.variants.map((v) => v.sku.toLowerCase())).size === p.variants.length, {
    message: 'Each variant needs a different SKU.',
    path: ['variants'],
  });

export type ProductInput = z.infer<typeof productSchema>;

export const orderUpdateSchema = z.object({
  status: z.enum(['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'RETURNED', 'CANCELLED']).optional(),
  paymentStatus: z.enum(['PAID', 'REFUNDED']).optional(),
  courier: text(60).optional(),
  trackingNumber: text(80).optional(),
  adminNotes: text(2000).optional(),
});

export const customerUpdateSchema = z.object({
  name: required(100),
  phone: text(20),
  notes: text(2000),
});

export const storeSettingsSchema = z.object({
  businessName: required(100),
  supportEmail: z.union([z.literal(''), email]),
  supportPhone: z
    .string()
    .trim()
    .max(30)
    .regex(/^$|^[+]?[\d\s()-]{8,20}$/, 'Enter a valid phone number.'),
  whatsappNumber: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s+()-]/g, ''))
    .pipe(z.string().regex(/^$|^\d{10,15}$/, 'Use digits with the country code, e.g. 919811024680.')),
  address: text(300),
  businessHours: text(100),
  instagramHandle: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, ''))
    .pipe(z.string().regex(/^[\w.]{0,30}$/, 'Use the handle only, e.g. alodlo.atelier.')),
  locationLine: text(80),
  grievanceOfficer: text(100),
});
