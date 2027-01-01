import Image from 'next/image';
import Link from 'next/link';
import { bookingLink } from '../lib/contact.mjs';
import Words from './Words';

// What follows the photos of a category: the way to the next one and to a booking
export default function Category({ category, categories }) {
  const filled = categories.filter((c) => c.photos.length > 0);
  const next = filled[(filled.indexOf(category) + 1) % filled.length];
  const wide = next.photos.find((p) => p.width > p.height) ?? next.photos[0];

  return (
    <>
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
    </>
  );
}
