import type { MetadataRoute } from 'next';
import { getContent } from '@/content/read';
import { hrefOfChapter, hrefOfSubject } from '@/site/addresses';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const { site, subjects } = getContent();
  const pages = subjects.flatMap(({ id, chapters }) => [
    hrefOfSubject(id),
    ...chapters.map((chapter) => hrefOfChapter(id, chapter.id)),
  ]);
  return ['', ...pages.map((href) => href.slice(1))].map((href) => ({ url: site.url + href }));
}
