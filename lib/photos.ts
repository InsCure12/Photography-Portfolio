export const categories = [
  { id: 'weddings', label: 'Weddings' },
  { id: 'portraits', label: 'Portraits' },
  { id: 'products', label: 'Products' },
  { id: 'events', label: 'Events' },
] as const;

export type Category = (typeof categories)[number]['id'];

export type Photo = {
  src?: string;
  file: string;
  title: string;
  category: Category;
  alt: string;
  width: number;
  height: number;
};

// Files live in public/photos. Photos uploaded through /admin are shown before these.
export const photos: Photo[] = [
  {
    file: 'ADP08209.jpg',
    title: 'Wedding',
    category: 'weddings',
    alt: 'Balinese bride and groom in gold headdresses and red and green songket',
    width: 1334,
    height: 2000,
  },
  {
    file: 'ADP01102.jpg',
    title: 'Engagement',
    category: 'weddings',
    alt: 'Couple showing an engagement ring in front of pink and blue flowers by the sea',
    width: 2000,
    height: 1334,
  },
  {
    file: 'DSC09934.jpg',
    title: 'Portrait',
    category: 'portraits',
    alt: 'Woman in a black dress on a rocky shore under tall clouds',
    width: 1334,
    height: 2000,
  },
  {
    file: 'ADP03570.jpg',
    title: 'Food',
    category: 'products',
    alt: 'Stuffed chicken roll with asparagus and an edible flower on a black plate',
    width: 1334,
    height: 2000,
  },
  {
    file: 'ADP09738.jpg',
    title: 'Portrait',
    category: 'portraits',
    alt: 'Woman in a red dress sitting inside a woven nest swing among palms',
    width: 1334,
    height: 2000,
  },
  {
    file: 'DPF00966.jpg',
    title: 'Balinese ceremony',
    category: 'events',
    alt: 'Sepia portrait of a woman in a lace kebaya and floral hairpiece, looking down',
    width: 1333,
    height: 2000,
  },
  {
    file: 'ADP09185.jpg',
    title: 'Birthday',
    category: 'events',
    alt: 'Young woman holding white flowers in front of balloons and a sequin backdrop',
    width: 1334,
    height: 2000,
  },
  {
    file: 'ADP00055.jpg',
    title: 'Photo studio',
    category: 'portraits',
    alt: 'Team of eight in matching navy shirts posed around a blue sofa in a white studio',
    width: 1334,
    height: 2000,
  },
];

export const photoSrc = (photo: Photo) => photo.src ?? `/photos/${photo.file.toLowerCase()}`;

// An uploaded photo's details live in its storage path, so no database is needed:
// photos/<category>/<width>x<height>/<title>/<file>.jpg
const clean = (text: string) => text.replace(/[^\p{L}\p{N} ,.()&'_-]/gu, '').replace(/\.{2,}/g, '.').trim().slice(0, 80);

export function toPath(category: string, width: number, height: number, title: string, fileName: string) {
  const known = categories.find(({ id }) => id === category);
  const validSize = [width, height].every((n) => Number.isInteger(n) && n > 0 && n <= 2000);
  const file = clean(fileName.replace(/\.[^.]*$/, ''));
  if (!known || !validSize || !file) return null;
  return `photos/${known.id}/${width}x${height}/${clean(title) || known.label}/${file}.jpg`;
}

export function fromPath(path: string, src: string): Photo | null {
  const match = path.match(/^photos\/([a-z]+)\/(\d+)x(\d+)\/([^/]+)\/([^/]+)$/);
  const known = categories.find(({ id }) => id === match?.[1]);
  if (!match || !known) return null;
  const [, , width, height, title, file] = match;
  return { src, file, title, category: known.id, alt: `${title}, photographed by Adip`, width: +width, height: +height };
}
