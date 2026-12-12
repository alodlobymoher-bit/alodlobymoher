import 'server-only';
import { createHash } from 'node:crypto';

const FOLDER = 'alodlo';
/** Applied on upload so originals are never stored larger than the storefront needs. */
const INCOMING_TRANSFORMATION = 'c_limit,w_1600,h_1600,q_auto';

function config() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function cloudinaryCloudName(): string | null {
  return config()?.cloudName ?? null;
}

function sign(params: Record<string, string>, secret: string): string {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(payload + secret).digest('hex');
}

/** The browser uploads straight to Cloudinary, so image bytes never pass through Vercel. */
export function createUploadSignature() {
  const cfg = config();
  if (!cfg) return null;
  const params = {
    allowed_formats: 'jpg,jpeg,png,webp,avif',
    folder: FOLDER,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: INCOMING_TRANSFORMATION,
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`,
    fields: { ...params, api_key: cfg.apiKey, signature: sign(params, cfg.apiSecret) },
  };
}

export async function destroyImage(publicId: string): Promise<boolean> {
  const cfg = config();
  if (!cfg || !publicId.startsWith(`${FOLDER}/`)) return false;
  const params = { invalidate: 'true', public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: cfg.apiKey, signature: sign(params, cfg.apiSecret) });
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/destroy`, {
      method: 'POST',
      body,
    });
    return res.ok;
  } catch (error) {
    console.error('Cloudinary delete failed', error);
    return false;
  }
}
