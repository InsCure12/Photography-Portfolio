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
  const photos = category?.photos ?? interleave(categories.map((c) => c.photos));

  return (
    <Page key={slug}>
      <main className="portfolio-page">
        {/* Its own name per page, so the old title fades where it was while the new one is announced */}
        <Words as="h1" className="display now" style={{ viewTransitionName: `title-${slug || 'all'}` }}>{category?.label ?? 'Portfolio'}</Words>
        <CategoryNav links={categoryLinks(categories)} current={slug} />
        {photos.length > 0
          ? <Gallery className={category ? 'rows one-category' : 'rows'} photos={photos} />
          : <p className="empty">First photos coming soon</p>}
        {category && <Category category={category} categories={categories} />}
      </main>
    </Page>
  );
}
