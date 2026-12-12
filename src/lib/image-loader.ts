/**
 * Replaces Vercel Image Optimization: Cloudinary and Unsplash resize on their own CDNs, and
 * bundled photos use pre-built variants. No image work runs on Vercel.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('https://res.cloudinary.com/')) {
    return src.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);
  }
  if (src.startsWith('https://images.unsplash.com/') || src.startsWith('https://plus.unsplash.com/')) {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    url.searchParams.set('q', String(quality ?? 75));
    url.searchParams.set('auto', 'format');
    return url.toString();
  }
  const bundled = /^\/images\/([\w-]+)\.jpg$/.exec(src);
  if (bundled) return `/images/opt/${bundled[1]}-${width <= 640 ? 640 : 1280}.webp`;
  return src;
}
