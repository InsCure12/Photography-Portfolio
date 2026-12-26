'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll motion for the whole site. Without JavaScript or with reduced motion everything is simply in place
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ autoRaf: true, prevent: (node) => node.matches?.('dialog, textarea') });
    // A link clicked while the page still glides would lose against the glide, so stop it first
    const halt = (e) => { if (e.target.closest('a')) lenis.scrollTo(scrollY, { immediate: true, force: true }); };
    document.addEventListener('click', halt, true);
    return () => {
      document.removeEventListener('click', halt, true);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    delete root.dataset.nav;
    if (reduced()) return;

    // Headings and short texts play once, when they come in from below
    const enter = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.dataset.motion = 'play';
        enter.unobserve(target);
      }
    }, { rootMargin: '0px 0px -5% 0px' });
    for (const el of document.querySelectorAll('.words, .fade')) {
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.dataset.motion = 'wait';
      enter.observe(el);
    }

    // The ring only turns while it is on screen
    const ring = document.querySelector('.ring');
    const visible = new IntersectionObserver(([entry]) => { ring.dataset.offscreen = !entry.isIntersecting; });
    if (ring) visible.observe(ring.parentElement);

    const cards = [...document.querySelectorAll('.wheel .shot')];
    const band = document.querySelector('.band');
    const frames = [...document.querySelectorAll('.strip .frame')];
    let last = scrollY;
    let request = 0;
    function update() {
      request = 0;
      // The menu leaves on the way down and returns on the way up
      if (Math.abs(scrollY - last) > 4) {
        root.dataset.nav = scrollY > last && scrollY > 80 ? 'hidden' : 'shown';
        last = scrollY;
      }
      // Cards tip over as they leave at the top. offsetTop ignores the rotation itself
      for (const card of cards) {
        const top = card.offsetTop + card.parentElement.getBoundingClientRect().top;
        card.style.setProperty('--turn', Math.min(1, Math.max(0, (96 - top) / card.offsetHeight)));
      }
      // The band widens until it reaches the middle of the screen
      if (band) band.style.setProperty('--inset', `${Math.min(1, Math.max(0, band.getBoundingClientRect().top / innerHeight * 2 - 1)) * 13.75}%`);
      // Photos move a little slower than their frames
      for (const frame of frames) {
        const { top, height } = frame.getBoundingClientRect();
        const progress = (innerHeight - top) / (innerHeight + height);
        if (progress > -0.2 && progress < 1.2) frame.style.setProperty('--shift', `${(Math.min(1, Math.max(0, progress)) - 0.5) * 20}%`);
      }
    }
    const onScroll = () => { request ||= requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      enter.disconnect();
      visible.disconnect();
      cancelAnimationFrame(request);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  return null;
}
