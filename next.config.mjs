export default {
  images: { remotePatterns: [new URL('https://*.public.blob.vercel-storage.com/photos/**')] },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  // Pages are rebuilt on the server after an upload, and lib/photos.mjs reads these files then
  outputFileTracingIncludes: { '/**': ['./public/photos/**/*'] },
};
