import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import alts from './alts.json' with { type: 'json' };

const ROOT = path.join(process.cwd(), 'public', 'photos');

export const slugify = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const labelFor = (slug) => slug[0].toUpperCase() + slug.slice(1).replaceAll('-', ' ');

// Takes one photo from each category in turn, so no category buries the others
export function interleave(groups) {
  const longest = Math.max(0, ...groups.map((group) => group.length));
  return Array.from({ length: longest }, (_, i) => groups.flatMap((group) => group.slice(i, i + 1))).flat();
}

// The camera's own file name, without the suffix added by editing apps
const cameraFile = (name) => `${name.split('-')[0]}.jpg`;

async function readCategory(slug, uploads) {
  const files = (await readdir(path.join(ROOT, slug))).filter((file) => file.endsWith('.webp')).sort();
  const photos = await Promise.all(files.map(async (file) => {
    const { width, height } = await sharp(path.join(ROOT, slug, file)).metadata();
    const name = file.slice(0, -'.webp'.length);
    const category = labelFor(slug);
    return {
      src: `/photos/${slug}/${encodeURIComponent(file)}`,
      width,
      height,
      name,
      file: cameraFile(name),
      category,
      note: alts[name],
      alt: alts[name] ?? `${category} photo by Dipograph`,
    };
  }));
  // No name, because services pick their photo by it and only mean the files in this repository
  const uploaded = uploads.filter((upload) => upload.slug === slug).map(({ src, width, height, name }) => ({
    src, width, height, file: cameraFile(name), category: labelFor(slug), note: alts[name], alt: alts[name] ?? `${labelFor(slug)} photo by Dipograph`,
  }));
  return { slug, label: labelFor(slug), photos: [...uploaded, ...photos] };
}

export async function getCategories() {
  // Loaded here, because scripts/photos.mjs and the tests use this file outside Next.js
  const { getUploads } = await import('./uploads.mjs');
  const [folders, uploads] = await Promise.all([readdir(ROOT, { withFileTypes: true }), getUploads()]);
  const categories = await Promise.all(folders.filter((f) => f.isDirectory()).map((f) => readCategory(f.name, uploads)));
  // A folder without photos is kept: its page says that they are coming
  return categories
    .sort((a, b) => b.photos.length - a.photos.length || a.slug.localeCompare(b.slug));
}

export const categoryLinks = (categories) => [
  { slug: '', label: 'All', count: categories.reduce((sum, c) => sum + c.photos.length, 0) },
  ...categories.map((c) => ({ slug: c.slug, label: c.label, count: c.photos.length })),
];
