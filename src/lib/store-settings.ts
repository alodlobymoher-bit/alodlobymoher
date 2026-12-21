/** Contact and business details, edited by the admin under Store settings. Safe for client code. */
export interface StoreSettings {
  businessName: string;
  supportEmail: string;
  supportPhone: string;
  /** Digits only, with country code, e.g. 919811024680. Empty hides WhatsApp links. */
  whatsappNumber: string;
  address: string;
  businessHours: string;
  /** Without the @. Empty hides Instagram links. */
  instagramHandle: string;
  /** The short line in the footer, e.g. "New Delhi, India". */
  locationLine: string;
  /** Name shown as Grievance Officer on the contact page. Empty shows the customer care team. */
  grievanceOfficer: string;
}

/** Shown until the admin saves real details. Placeholders: confirm every value with the client. */
export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  businessName: 'ALO DLO',
  supportEmail: 'concierge@alodlo.com',
  supportPhone: '+91 98110 24680',
  whatsappNumber: '919811024680',
  address: 'ALO DLO Atelier\nNew Delhi, India',
  businessHours: 'Monday to Saturday, 11 am to 7 pm IST',
  instagramHandle: 'alodlo.atelier',
  locationLine: 'New Delhi, India',
  grievanceOfficer: '',
};

export const SETTINGS_KEYS = Object.keys(DEFAULT_STORE_SETTINGS) as (keyof StoreSettings)[];

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
export const whatsappHref = (digits: string) => `https://wa.me/${digits.replace(/\D/g, '')}`;
export const instagramHref = (handle: string) => `https://instagram.com/${handle.replace(/^@/, '')}`;
