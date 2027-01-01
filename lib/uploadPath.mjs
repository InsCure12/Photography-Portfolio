// An upload's details live in its storage path, so no database is needed:
// photos/<category>/<width>x<height>/<camera file name>.jpg
export const LONGEST_SIDE = 2400;

const photoName = (fileName) => fileName.replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 80);

// Two photos with the same key count as the same photo.
// shortcut: goes by file name, so a renamed copy is not noticed, compare the image itself if that happens often
export const photoKey = (fileName) => photoName(fileName).toLowerCase();

export function toPath(slug, width, height, fileName) {
  const name = photoName(fileName);
  const validSize = [width, height].every((n) => Number.isInteger(n) && n > 0 && n <= LONGEST_SIDE);
  if (!/^[a-z0-9-]+$/.test(slug) || !validSize || !name) return null;
  return `photos/${slug}/${width}x${height}/${name}.jpg`;
}

export function fromPath(path, src) {
  const match = path.match(/^photos\/([a-z0-9-]+)\/(\d+)x(\d+)\/([^/]+)\.jpg$/);
  return match && { src, slug: match[1], width: Number(match[2]), height: Number(match[3]), name: match[4] };
}
