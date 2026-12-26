'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { bookingLink } from '../lib/contact.mjs';

export default function Nav({ categories }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const category = categories.find((c) => pathname === `/portfolio/${c.slug}`);
  const close = () => setOpen(false);

  return (
    <header>
      <nav
        className="site-nav"
        aria-label="Main"
        onKeyDown={(e) => { if (e.key === 'Escape') close(); }}
        onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
      >
        <div className="nav-bar">
          <Link className="logo" href="/" onClick={close}>DIPOGRAPH</Link>
          <button aria-controls="primary-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div className="nav-links" id="primary-nav" hidden={!open}>
          <Link href="/portfolio" onClick={close}>Portfolio</Link>
          <div className="nav-sub">
            {categories.map((c) => <Link key={c.slug} href={`/portfolio/${c.slug}`} onClick={close}>{c.label}</Link>)}
          </div>
          <Link href="/#services" onClick={close}>Services</Link>
          <Link href="/#about" onClick={close}>About</Link>
          <Link href="/#contact" onClick={close}>Contact</Link>
        </div>
      </nav>
      <a className="book-link" href={bookingLink(category?.label)} target="_blank" rel="noopener">Book a shoot</a>
    </header>
  );
}
