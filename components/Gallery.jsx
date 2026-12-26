'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const Icon = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

function animate(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return Promise.resolve();
  }
  return document.startViewTransition(update).finished;
}

// start and end pick the photos shown here, while the viewer always leafs through all of them
export default function Gallery({ photos, className = 'rows', eager = false, start = 0, end, sizes }) {
  const grid = useRef(null);
  const dialog = useRef(null);
  const touchX = useRef(null);
  const [index, setIndex] = useState(null);

  const thumb = (i) => grid.current.querySelectorAll('.shot')[i - start];
  const step = (by) => setIndex((i) => (i + by + photos.length) % photos.length);

  // Without JavaScript the link simply opens the large image
  function open(e, i) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const image = thumb(i).querySelector('.frame');
    image.style.viewTransitionName = 'photo';
    animate(async () => {
      image.style.viewTransitionName = '';
      flushSync(() => setIndex(i));
      dialog.current.showModal();
      // Wait briefly for the large image, so the photo grows instead of flashing empty
      await Promise.race([
        dialog.current.querySelector('img:not([hidden])').decode().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);
    });
  }

  function close() {
    // The photo may be shown elsewhere on the page, then the first one here takes the focus
    const link = thumb(index) ?? thumb(start);
    const image = link.querySelector('.frame');
    animate(() => {
      dialog.current.close();
      flushSync(() => setIndex(null));
      link.focus();
      image.style.viewTransitionName = 'photo';
    }).finally(() => { image.style.viewTransitionName = ''; });
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }

  function onTouchEnd(e) {
    const moved = e.changedTouches[0].clientX - touchX.current;
    if (touchX.current !== null && Math.abs(moved) > 48) step(moved < 0 ? 1 : -1);
    touchX.current = null;
  }

  const photo = photos[index];
  const count = photos.length;
  // The neighbours are loaded ahead, so the next photo is there at once
  const loaded = photo ? [...new Set([index, (index + 1) % count, (index - 1 + count) % count])] : [];

  return (
    <>
      <div className={className} ref={grid} style={{ '--n': photos.length }}>
        {photos.slice(start, end).map((p, n) => (
          <a key={p.src} className="shot" href={p.src} style={{ '--r': p.width / p.height, '--i': n }} onClick={(e) => open(e, start + n)}>
            <span className="frame">
              <Image src={p.src} width={p.width} height={p.height} alt={p.alt} loading={eager ? 'eager' : 'lazy'} sizes={p.sizes ?? sizes ?? `(max-width: 640px) 100vw, ${Math.round((p.width / p.height) * 480)}px`} />
            </span>
            {p.note && <span className="note" aria-hidden="true">{p.note}</span>}
            <span className="caption"><span>{p.category}</span><span className="file">{p.file}</span></span>
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Photo viewer"
        onCancel={(e) => { e.preventDefault(); close(); }}
        onKeyDown={onKeyDown}
        onClick={(e) => { if (!e.target.closest('img, button')) close(); }}
        onTouchStart={(e) => { touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
        onTouchEnd={onTouchEnd}
      >
        {photo && (
          <>
            <div className="viewer-bar">
              <p aria-live="polite">{photo.category} <span className="file">{photo.file}</span></p>
              <span className="viewer-count">{index + 1} of {count}</span>
              <button aria-label="Close" onClick={close}><Icon d="M18 6 6 18M6 6l12 12" /></button>
            </div>
            <div className="viewer-stage">
              {loaded.map((i) => (
                <Image key={photos[i].src} src={photos[i].src} width={photos[i].width} height={photos[i].height} alt={photos[i].alt} sizes="100vw" loading="eager" hidden={i !== index} />
              ))}
            </div>
            {count > 1 && (
              <>
                <button className="viewer-prev" aria-label="Previous photo" onClick={() => step(-1)}><Icon d="m15 18-6-6 6-6" /></button>
                <button className="viewer-next" aria-label="Next photo" onClick={() => step(1)}><Icon d="m9 18 6-6-6-6" /></button>
              </>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
