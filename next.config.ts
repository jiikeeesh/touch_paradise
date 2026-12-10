import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.83'],

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  // Force Next.js file tracer to include pg-cloudflare dist files.
  // pg detects process.versions['workerd'] and unconditionally requires
  // pg-cloudflare in Cloudflare Workers — without this, the traced bundle
  // copies package.json but omits dist/index.js, crashing at startup.
  outputFileTracingIncludes: {
    '/**': ['./node_modules/pg-cloudflare/dist/**'],
  },

  // Treat pg and prisma as external so Next.js handles their file tracing
  // instead of bundling them (avoids symlink/native module issues on Workers).
  serverExternalPackages: ['pg', 'pg-cloudflare', '@prisma/client', '.prisma/client', '@prisma/adapter-pg'],

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
        port: '',
        pathname: '/**',
      },
      {
        // R2 public dev subdomain (pub-*.r2.dev)
        protocol: 'https',
        hostname: '*.r2.dev',
        port: '',
        pathname: '/**',
      },
      {
        // Legacy Vercel Blob images
        protocol: 'https',
        hostname: 'mfptivvhuxolxbrk.public.blob.vercel-storage.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};
export default nextConfig;

