import { fileURLToPath } from 'node:url';

const isStaticExport = process.env.STATIC_EXPORT === '1' || process.env.RELATIVE_ASSETS === '1';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
  ...(isStaticExport
    ? { output: 'export', trailingSlash: true }
    : {
        async headers() {
          return [
            {
              source: '/(.*)',
              headers: securityHeaders,
            },
          ];
        },
      }),
  images: { unoptimized: true },
  // Para publicar em subpasta, defina NEXT_PUBLIC_BASE_PATH
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  // build para hospedagem em pasta relativa (ex.: prévia publicada)
  ...(process.env.RELATIVE_ASSETS ? { assetPrefix: '.' } : {}),
};

export default nextConfig;
