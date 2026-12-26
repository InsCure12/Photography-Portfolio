import { ViewTransition } from 'react';
import { categoryLinks, getCategories } from '../lib/photos.mjs';
import Footer from './Footer';

// The old page fades out, then the new one fades in. It has to sit in each page, because a layout never leaves
export default async function Page({ children }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>
        {children}
        <Footer categories={categoryLinks(await getCategories()).slice(1)} />
      </div>
    </ViewTransition>
  );
}
