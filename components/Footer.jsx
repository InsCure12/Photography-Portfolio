import Link from 'next/link';
import { bookingLink, EMAIL, INSTAGRAM } from '../lib/contact.mjs';

export default function Footer({ categories }) {
  return (
    <footer className="footer">
      <p className="display">Photographs made in Bali</p>
      <div className="footer-links">
        <div className="footer-main">
          {categories.map((c) => <Link key={c.slug} href={`/portfolio/${c.slug}`}>{c.label}</Link>)}
        </div>
        <div className="footer-main">
          <Link href="/portfolio">Portfolio</Link>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
        </div>
        <div className="footer-small">
          <a href={bookingLink()} target="_blank" rel="noopener">WhatsApp</a>
          <a href={INSTAGRAM}>Instagram</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <span>Bali, Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
