import { z } from 'zod';
import { removeUnusedImages } from '@/lib/server/admin-catalog';
import { createUploadSignature } from '@/lib/server/cloudinary';
import { ApiError, readBody, route } from '@/lib/server/http';

/** Hands the browser a short-lived signature for a direct upload. */
export const POST = route({ admin: true, limit: { name: 'upload', max: 60, windowSeconds: 600 } }, async () => {
  const signature = createUploadSignature();
  if (!signature) throw new ApiError(503, 'Cloudinary is not configured.');
  return signature;
});

/** Drops an upload that was removed from a form before it was saved. */
export const DELETE = route({ admin: true }, async (req) => {
  const image = await readBody(req, z.object({ url: z.string().max(600), publicId: z.string().max(200) }));
  await removeUnusedImages([image]);
});
