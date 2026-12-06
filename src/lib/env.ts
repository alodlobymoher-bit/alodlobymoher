export function isUiPreviewEnabled(): boolean {
  return process.env.NEXT_PUBLIC_UI_PREVIEW !== 'false';
}

export const SITE_CONFIG = {
  brandName: 'ALO DLO',
  monogram: 'AD',
  tagline: 'Dressed in Statement. Anchored in Poise.',
  atelierLocation: 'New Delhi • Mumbai • London',
  freeShippingThresholdInr: 4999,
  supportEmail: 'concierge@alodlo.com',
  supportPhone: '+91 98110 24680',
  instagramHandle: '@alodlo.atelier',
} as const;
