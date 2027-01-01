import Image from 'next/image';
import Link from 'next/link';
import { bookingLink } from '../lib/contact.mjs';
import { categoryLinks } from '../lib/photos.mjs';
import { services } from '../lib/services.mjs';
import CategoryNav from './CategoryNav';
import Gallery from './Gallery';
import Words from './Words';

// How many photos the wheel shows, one below the other. The rest follow in rows
const WHEEL = 6;

const first = (photos, wanted) => photos.find(wanted) ?? photos[0];

export default function Category({ category, categories }) {
  // An upright photo opens the page, since it stands beside the title
  const cover = first(category.photos, (p) => p.height > p.width);
  // The cards come next and need a text, so photos with a note go before those without
  const photos = category.photos.toSorted((a, b) => (b === cover) - (a === cover) || Boolean(b.note) - Boolean(a.note));
  const service = services.find((s) => s.link === category.slug);

  const filled = categories.filter((c) => c.photos.length > 0);
  const next = filled[(filled.indexOf(category) + 1) % filled.length];
  const wide = first(next.photos, (p) => p.width > p.height);

  return (
    <main className="category-page">
      <section className="category-hero">
        {cover
          ? <Gallery className="cover" eager photos={photos} end={1} sizes="(max-width: 820px) 100vw, 40vw" />
          : <p className="cover cover-empty">First photos coming soon</p>}
        <CategoryNav links={categoryLinks(categories)} current={category.slug} />
        <Words as="h1" className="display now">{category.label}</Words>
      </section>

      <section className={photos.length > 1 ? 'category-intro' : 'category-intro single'}>
        <div className="intro-text">
          <Words className="display">{service?.name ?? 'We plan the shoot together'}</Words>
          <p className="fade">{service?.text ?? 'Clean composition, true-to-life color and direction when you need it'}</p>
        </div>
        {photos.length > 1 && <Gallery className="wheel" photos={photos} start={1} end={1 + WHEEL} sizes="(max-width: 820px) 100vw, 24vw" />}
      </section>

      {photos.length > 1 + WHEEL && <Gallery className="rows one-category" photos={photos} start={1 + WHEEL} />}

      {next !== category && (
        <Link className="band" href={`/portfolio/${next.slug}`}>
          <Image src={wide.src} width={wide.width} height={wide.height} alt="" sizes="100vw" />
          <Words className="display">{next.label}</Words>
          <span className="btn">See {next.label}</span>
        </Link>
      )}

      <section className="booking">
        <Words className="display">Book your session</Words>
        <a className="btn" href={bookingLink(category.label)} target="_blank" rel="noopener">Book on WhatsApp</a>
        <p>Share the occasion, your preferred dates and any inspiration</p>
      </section>
    </main>
  );
}
