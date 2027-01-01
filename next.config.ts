import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pins the project root so a lockfile in a parent folder is never picked up.
  // Photos uploaded through /admin, resized to 2000 px in the browser before they are sent.
  images: { remotePatterns: [new URL('https://*.public.blob.vercel-storage.com/photos/**')] },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  turbopack: { root: __dirname },
};

export default nextConfig;
