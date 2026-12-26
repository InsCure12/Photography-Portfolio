'use client';

import { useEffect, useState } from 'react';
import Gallery from './Gallery';

const COUNT = 10;

const pick = (photos) => photos
  .map((photo) => ({ photo, order: Math.random() }))
  .sort((a, b) => a.order - b.order)
  .slice(0, COUNT)
  .map(({ photo }) => photo);

// The page is built once for everyone, so the photos are drawn in the browser, on every visit.
// The ring starts empty instead of with a fixed set, which would flash before the draw
export default function Ring({ photos }) {
  const [drawn, setDrawn] = useState([]);
  useEffect(() => setDrawn(pick(photos)), [photos]);

  return (
    <>
      <Gallery className="ring" eager photos={drawn} />
      <noscript><Gallery className="ring" eager photos={photos.slice(0, COUNT)} /></noscript>
    </>
  );
}
