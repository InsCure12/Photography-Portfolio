import { list } from '@vercel/blob';
import { cache } from 'react';
import { fromPath } from './uploadPath.mjs';

export const storageReady = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// Newest first, read once per page render.
// shortcut: reads the first 1000 uploads only, page through list() if the portfolio outgrows that
export const getUploads = cache(async () => {
  if (!storageReady()) return [];
  const { blobs } = await list({ prefix: 'photos/' });
  return blobs
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    .map(({ pathname, url }) => fromPath(pathname, url))
    .filter(Boolean);
});
