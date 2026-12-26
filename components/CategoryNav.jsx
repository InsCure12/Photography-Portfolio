'use client';

import Link from 'next/link';

// On small screens the row scrolls sideways, so bring the open category into view
function reveal(link) {
  if (link) link.parentElement.scrollLeft = link.offsetLeft - (link.parentElement.clientWidth - link.offsetWidth) / 2;
}

export default function CategoryNav({ links, current }) {
  return (
    <nav className="categories" aria-label="Portfolio categories">
      {links.map(({ slug, label, count }) => (
        <Link key={slug} href={slug ? `/portfolio/${slug}` : '/portfolio'} aria-current={slug === current ? 'page' : undefined} ref={slug === current ? reveal : undefined}>
          {label} {count > 0 && <span>{count}</span>}
        </Link>
      ))}
    </nav>
  );
}
