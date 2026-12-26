import Category from '../../../components/Category';
import CategoryNav from '../../../components/CategoryNav';
import Gallery from '../../../components/Gallery';
import Page from '../../../components/Page';
import Words from '../../../components/Words';
import { categoryLinks, getCategories, interleave } from '../../../lib/photos.mjs';

export const dynamicParams = false;

export async function generateStaticParams() {
  const categories = await getCategories();
  return [{ category: [] }, ...categories.map((c) => ({ category: [c.slug] }))];
}

export async function generateMetadata({ params }) {
  const slug = (await params).category?.[0];
  const label = (await getCategories()).find((c) => c.slug === slug)?.label;
  return {
    title: `${label ?? 'Portfolio'} | Dipograph`,
    description: `${label ?? 'Wedding, portrait, food and event'} photography by Dipograph in Bali.`,
  };
}

export default async function Portfolio({ params }) {
  const slug = (await params).category?.[0] ?? '';
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);

  return (
    <Page key={slug}>
      {category ? <Category category={category} categories={categories} /> : (
        <main className="portfolio-page">
          <Words as="h1" className="display now">Portfolio</Words>
          <CategoryNav links={categoryLinks(categories)} current="" />
          <Gallery photos={interleave(categories.map((c) => c.photos))} />
        </main>
      )}
    </Page>
  );
}
