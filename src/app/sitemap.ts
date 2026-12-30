import type { MetadataRoute } from 'next';
import { getContent } from '@/content/read';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: getContent().site.url }];
}
