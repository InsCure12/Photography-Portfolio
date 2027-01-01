import Image from 'next/image';
import BookingForm from '@/components/BookingForm';
import Gallery from '@/components/Gallery';
import SiteHeader from '@/components/SiteHeader';
import { photos } from '@/lib/photos';
import { services, site, stats } from '@/lib/site';
import { uploadedPhotos } from '@/lib/uploads';

export default async function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />

      <main id="main">
        <section className="hero" id="home">
          <div className="wrap hero-row">
            <div className="hero-text">
              <h1>I’m Adip, a photographer and visual storyteller</h1>
              <p className="lead">
                Weddings, portraits, products and events, photographed with clean composition and true-to-life color.
              </p>
              <div className="hero-actions">
                <a className="button" href="#book">Book a shoot</a>
                <a className="text-link" href="#gallery">See the gallery</a>
              </div>
              <dl className="stats">
                {stats.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Image
              className="hero-portrait"
              src="/profile.jpg"
              width={374}
              height={512}
              sizes="(max-width: 700px) 340px, 460px"
              loading="eager"
              fetchPriority="high"
              alt="Adip in sunglasses and a brown shirt, lit against a deep red wall"
            />
          </div>
        </section>

        <Gallery photos={[...(await uploadedPhotos()), ...photos]} />

        <div className="wrap info">
          <section id="services" aria-labelledby="services-title">
            <h2 id="services-title">Services</h2>
            <dl className="service-list">
              {services.map(({ name, detail }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section id="about" aria-labelledby="about-title">
            <h2 id="about-title">About</h2>
            <p>I’m an Indonesian photographer based in Bandung. I work with couples, families, makers and brands.</p>
            <p>We plan the shoot together, I direct you on the day, then I deliver your gallery.</p>
          </section>
        </div>

        <section className="book" id="book" aria-labelledby="book-title">
          <div className="wrap book-row">
            <div>
              <h2 id="book-title">Book your session</h2>
              <p className="lead">
                Tell me the occasion and your preferred date. I’ll reply within 24 hours with packages and availability.
              </p>
              <ul className="contact-list">
                <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
                <li><a href={site.instagram} target="_blank" rel="noopener">Instagram @adipjpeg</a></li>
              </ul>
            </div>
            <BookingForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          <p>{site.name}, Bandung, Indonesia</p>
          <a href="#home">Back to top</a>
        </div>
      </footer>
    </>
  );
}
