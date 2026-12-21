import 'server-only';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { DEFAULT_STORE_SETTINGS, SETTINGS_KEYS, type StoreSettings } from '@/lib/store-settings';
import { db } from './db';
import { shareInFlight } from './shareInFlight';

const ID = 'store';

function pick(row: Partial<StoreSettings> | null): StoreSettings {
  const settings = { ...DEFAULT_STORE_SETTINGS };
  if (row) for (const key of SETTINGS_KEYS) if (typeof row[key] === 'string') settings[key] = row[key];
  return settings;
}

/** For the admin form: the saved row, or the placeholders if nothing has been saved yet. */
export async function readStoreSettings(): Promise<StoreSettings> {
  return pick(await db.storeSettings.findUnique({ where: { id: ID } }));
}

/**
 * For the storefront and emails. Cached until the admin saves, so pages that show contact
 * details stay static and visits do not wake the database.
 */
export const getStoreSettings = shareInFlight(
  unstable_cache(readStoreSettings, ['store-settings-v1'], { tags: ['settings'], revalidate: 86_400 })
);

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  await db.storeSettings.upsert({ where: { id: ID }, update: settings, create: { id: ID, ...settings } });
  revalidateTag('settings');
  revalidatePath('/', 'layout');
}
