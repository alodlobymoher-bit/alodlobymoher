import { readBody, route } from '@/lib/server/http';
import { saveStoreSettings } from '@/lib/server/settings';
import { storeSettingsSchema } from '@/lib/server/validation';

export const PATCH = route({ admin: true }, async (req) => {
  await saveStoreSettings(await readBody(req, storeSettingsSchema));
});
