'use client';

import Image from 'next/image';
import { useRef, useState, type CSSProperties } from 'react';
import { categories, photoSrc, type Category, type Photo } from '@/lib/photos';

type Filter = 'all' | Category;

export default function Gallery({ photos }: { photos: Photo[] }) {
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: photos.length },
    ...categories.map(({ id, label }) => ({
      id,
      label,
      count: photos.filter((photo) => photo.category === id).length,
    })),
  ];
  const [filter, setFilter] = useState<Filter>('all');
  const [current, setCurrent] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());

  // The lightbox steps through the photos the current filter shows.
  const visible = photos.filter((photo) => filter === 'all' || photo.category === filter);
  const photo = current === null ? null : visible[current];

  function show(index: number) {
    setStatus('loading');
    setCurrent((index + visible.length) % visible.length);
  }

  function step(by: number) {
    if (current !== null && visible.length > 1) show(current + by);
  }

  function onClose() {
    if (photo) triggers.current.get(photoSrc(photo))?.focus();
    setCurrent(null);
  }

  return (
    <section className="gallery wrap" id="gallery" aria-labelledby="gallery-title">
      <div className="gallery-head">
        <h2 id="gallery-title">Gallery</h2>
        <div className="filters" role="group" aria-label="Filter photos by type">
          {filters.map(({ id, label, count }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span className="count">{count}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className={filter === 'all' ? 'shots' : 'shots filtered'}>
        {photos.map((item, i) => {
          const wide = item.width > item.height;
          return (
            <li
              key={photoSrc(item)}
              className={wide ? 'shot wide' : 'shot'}
              style={{ '--ratio': item.width / item.height } as CSSProperties}
              hidden={!visible.includes(item)}
            >
              <button
                type="button"
                ref={(el) => {
                  if (el) triggers.current.set(photoSrc(item), el);
                  else triggers.current.delete(photoSrc(item));
                }}
                onClick={() => {
                  show(visible.indexOf(item));
                  dialog.current?.showModal();
                }}
              >
                <Image
                  src={photoSrc(item)}
                  width={item.width}
                  height={item.height}
                  sizes={wide || i === 0 ? '(max-width: 700px) 92vw, 45vw' : '(max-width: 700px) 45vw, 25vw'}
                  alt={item.alt}
                />
                <span className="caption">
                  <span className="shot-title">{item.title}</span> <span className="file">{item.file}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={onClose}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}
      >
        <div className="lightbox-bar">
          <p aria-live="polite">{photo && `${photo.title}, ${current! + 1} of ${visible.length}`}</p>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div
          className="lightbox-stage"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          {photo && (
            <Image
              key={photoSrc(photo)}
              className={status === 'ready' ? undefined : 'pending'}
              src={photoSrc(photo)}
              width={photo.width}
              height={photo.height}
              sizes="100vw"
              loading="eager"
              alt={photo.alt}
              onLoad={() => setStatus('ready')}
              onError={() => setStatus('error')}
            />
          )}
          <p role="status">
            {photo && status === 'loading' && 'Loading photo'}
            {photo && status === 'error' && 'This photo could not load. Check your connection, then close and open it again.'}
          </p>
        </div>
        <div className="lightbox-bar lightbox-nav" hidden={visible.length < 2}>
          <button type="button" onClick={() => step(-1)}>Previous</button>
          <button type="button" onClick={() => step(1)}>Next</button>
        </div>
      </dialog>
    </section>
  );
}
