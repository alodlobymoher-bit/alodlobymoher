import path from 'node:path';
import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';

const csp = [
  "default-src 'self'",
  // Inline scripts are needed by Next; a nonce would force every page to render per request.
  `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://plus.unsplash.com https://*.razorpay.com",
  "font-src 'self' data:",
  `connect-src 'self' https://api.cloudinary.com https://*.razorpay.com${dev ? ' ws:' : ''}`,
  'frame-src https://api.razorpay.com https://checkout.razorpay.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  poweredByHeader: false,
  // Used by 'next dev' only; see loaderFile below.
  turbopack: { resolveAlias: { 'next/dist/shared/lib/image-loader': './src/lib/image-loader.ts' } },
  images: {
    loader: 'custom',
    // Next hands Turbopack a backslash path on Windows that it cannot resolve, so the alias covers it there.
    ...(process.env.TURBOPACK ? {} : { loaderFile: './src/lib/image-loader.ts' }),
    // Few widths means few derived images to pay for on Cloudinary.
    deviceSizes: [640, 960, 1280, 1600],
    imageSizes: [96, 384],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};

export default nextConfig;
