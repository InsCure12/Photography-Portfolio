// Turns the originals in img/portfolio/<category>/ into web copies in public/photos/<category>/.
// Originals dropped into public/photos/ by mistake are moved to img/portfolio/ first, so they are never published.
// It never deletes anything: to remove a photo from the site, delete both files.
import { mkdir, readdir, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { slugify } from '../lib/photos.mjs';

const SOURCE = 'img/portfolio';
const TARGET = 'public/photos';

for (const folder of await readdir(TARGET, { withFileTypes: true }).catch(() => [])) {
  if (!folder.isDirectory()) continue;
  for (const file of await readdir(path.join(TARGET, folder.name))) {
    if (file.startsWith('.') || file.endsWith('.webp')) continue;
    const from = path.join(TARGET, folder.name, file);
    const to = path.join(SOURCE, folder.name, file);
    if (await stat(to).catch(() => null)) {
      console.warn(`Left ${from} in place: ${to} already exists`);
      continue;
    }
    await mkdir(path.dirname(to), { recursive: true });
    await rename(from, to);
    console.log(`Moved ${from} to ${to}`);
  }
}

const folders = await readdir(SOURCE, { withFileTypes: true }).catch(() => []);
let added = 0;

for (const folder of folders) {
  if (folder.name.startsWith('.')) continue;
  if (!folder.isDirectory()) {
    console.warn(`Skipped ${folder.name}: move it into a category folder, like ${SOURCE}/weddings/`);
    continue;
  }
  const target = path.join(TARGET, slugify(folder.name));
  await mkdir(target, { recursive: true });

  for (const file of await readdir(path.join(SOURCE, folder.name))) {
    if (file.startsWith('.')) continue;
    const from = path.join(SOURCE, folder.name, file);
    const to = path.join(target, `${path.parse(file).name}.webp`);
    const [original, copy] = await Promise.all([stat(from), stat(to).catch(() => null)]);
    if (copy && copy.mtimeMs >= original.mtimeMs) continue;
    try {
      // Metadata such as GPS position is dropped, the color profile is kept
      await sharp(from).autoOrient().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).keepIccProfile().webp({ quality: 82 }).toFile(to);
      added++;
    } catch (error) {
      console.warn(`Skipped ${from}: ${error.message}`);
    }
  }
}
console.log(`Photos ready, ${added} new or updated`);
