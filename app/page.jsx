import Image from 'next/image';
import Link from 'next/link';
import ContactForm from '../components/ContactForm';
import Gallery from '../components/Gallery';
import Page from '../components/Page';
import Ring from '../components/Ring';
import Words from '../components/Words';
import portrait from '../img/profile/IMG_3416.jpg';
import { bookingLink, EMAIL, INSTAGRAM } from '../lib/contact.mjs';
import { getCategories, interleave } from '../lib/photos.mjs';
import { services } from '../lib/services.mjs';

export default async function Home() {
  const categories = await getCategories();
  const all = interleave(categories.map((c) => c.photos));

  return (
    <Page>
      <main>
        <section className="hero" aria-label="Dipograph, photographer in Bali">
          <p className="wordmark" aria-hidden="true">
            {[...'DIPOGRAPH'].map((letter, i) => <span key={i} style={{ '--i': i }}><span>{letter}</span></span>)}
          </p>
          <Ring photos={all.map((photo) => ({ ...photo, sizes: '(max-width: 640px) 160px, 320px' }))} />
          <p className="hero-note">Photographer in Bali</p>
          <ul className="stats">
            <li>4+ years</li>
            <li>280+ projects</li>
            <li>50 clients</li>
          </ul>
        </section>

        <section className="statement">
          <p className="fade">I’m Adip, the photographer behind Dipograph.<br /> I photograph couples, families, products and events, in studio or on location.</p>
          <Words as="h1" className="display">Wedding, portrait and event photography in Bali</Words>
        </section>

        <section className="services" id="services" aria-label="Services">
          {services.map(({ name, text, photo, focus, link }) => {
            const image = all.find((p) => p.name === photo);
            return (
              <article key={name}>
                {image && <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="(max-width: 820px) 100vw, 45vw" style={{ objectPosition: focus }} />}
                <Words className="display">{name}</Words>
                <div className="fade">
                  <p>{text}</p>
                  {categories.some((c) => c.slug === link) && <Link className="text-link" href={`/portfolio/${link}`}>See {link}</Link>}
                </div>
              </article>
            );
          })}
        </section>

        <section className="work" id="portfolio">
          <Words className="display">Selected work from the portfolio</Words>
          {categories.filter((c) => c.photos.length > 1).slice(0, 4).map((c) => (
            <article key={c.slug}>
              <Gallery className="strip" photos={c.photos.slice(0, 3).map((photo) => ({ ...photo, sizes: '(max-width: 820px) 100vw, 500px' }))} />
              <div className="fade">
                <h3>{c.label}</h3>
                <p>{c.photos.length} photos</p>
                <Link className="text-link" href={`/portfolio/${c.slug}`}>See {c.label}</Link>
              </div>
            </article>
          ))}
          <Link className="btn" href="/portfolio">See all {all.length} photos</Link>
        </section>

        <section className="about" id="about">
          <Image src={portrait} alt="The photographer behind Dipograph in sunglasses and a brown shirt against a dark red backdrop" />
          <Words className="display">We plan the shoot together</Words>
          <div>
            <p>I’m an Indonesian photographer. I look for pictures that feel natural but are made with intention: clean composition, true-to-life color and direction when you need it.</p>
            <p>I work closely with couples, families, makers and brands to plan the shoot, photograph it and deliver the finished gallery.</p>
          </div>
        </section>

        <section className="contact" id="contact">
          <div>
            <h2 className="display">Book your session</h2>
            <p>Share the occasion, your preferred dates and any inspiration. I’ll reply within 24 hours with packages and availability.</p>
            <dl>
              <div><dt>WhatsApp</dt><dd><a href={bookingLink()} target="_blank" rel="noopener">+62 821-4541-9561</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
              <div><dt>Instagram</dt><dd><a href={INSTAGRAM}>@dipograph.bali</a></dd></div>
              <div><dt>Location</dt><dd>Bali, Indonesia</dd></div>
            </dl>
          </div>
          <ContactForm />
        </section>
      </main>
    </Page>
  );
}
