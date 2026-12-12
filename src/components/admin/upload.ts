import { api } from './api';

export interface UploadedImage {
  url: string;
  publicId: string | null;
  alt: string;
}

const MAX_EDGE = 1600;

/** Shrinks in the browser first: faster uploads and less Cloudinary storage and bandwidth. */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
  return blob && blob.size < file.size ? blob : file;
}

export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 15 * 1024 * 1024) throw new Error('Images must be under 15 MB.');
  const signature = await api<{ uploadUrl: string; fields: Record<string, string> }>('/api/admin/uploads');
  const form = new FormData();
  Object.entries(signature.fields).forEach(([key, value]) => form.append(key, value));
  form.append('file', await compress(file));
  const res = await fetch(signature.uploadUrl, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? 'Upload failed.');
  return { url: data.secure_url, publicId: data.public_id, alt: '' };
}

export function discardUpload(image: { url: string; publicId: string | null }) {
  // The server only deletes it if nothing saved refers to it.
  if (image.publicId) api('/api/admin/uploads', 'DELETE', { url: image.url, publicId: image.publicId }).catch(() => {});
}
