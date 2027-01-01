import { list } from '@vercel/blob';
import { fromPath, type Photo } from './photos';

export const storageReady = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// shortcut: reads the first 1000 uploads only, page through list() if the gallery outgrows that.
export async function uploadedPhotos(): Promise<(Photo & { src: string })[]> {
  if (!storageReady()) return [];
  const { blobs } = await list({ prefix: 'photos/' });
  return blobs
    .sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
    .flatMap(({ pathname, url }) => {
      const photo = fromPath(pathname, url);
      return photo ? [{ ...photo, src: url }] : [];
    });
}
