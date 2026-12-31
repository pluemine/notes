import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { arrangeMaps } from '@/content/arrange';
import { placesOf } from '@/content/find';
import { getContent } from '@/content/read';
import { addressOfSearch, hrefOfChapter, hrefOfSubject } from '@/site/addresses';
import { Menu } from '@/site/menu/menu';
import { socialPicture } from '@/site/social-picture';
import { fontVariables } from '@/ui/fonts';
import { HeadScript } from '@/ui/head-script';
import { PointerEffects } from '@/ui/pointer/pointer-effects';
import { Reveals } from '@/ui/reveal/reveals';
import 'katex/dist/katex.min.css';
import '@/ui/styles/index.css';
import '@/site/site.css';

export function generateMetadata(): Metadata {
  const { site } = getContent();
  const name = `${site.logo}${site.name}`;
  return {
    metadataBase: new URL(site.url),
    title: { default: `${name} · ${site.title}`, template: `%s · ${name}` },
    description: site.summary,
    openGraph: { type: 'website', siteName: name, images: socialPicture },
    twitter: { card: 'summary_large_image', images: socialPicture },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const content = getContent();
  const { url, logo, name, mainSite } = content.site;
  const groups = arrangeMaps(content).flatMap((map) =>
    map.groups.map(({ id, name: title, stops }) => ({
      id,
      name: title,
      links: stops.map(({ subject, field }) => ({
        href: hrefOfSubject(subject.id),
        name: subject.name,
        color: field.color,
        chapters: subject.chapters.map((chapter) => ({
          href: hrefOfChapter(subject.id, chapter.id),
          name: chapter.name,
          places: placesOf(chapter),
        })),
      })),
    })),
  );
  return (
    // The script changes attributes of this element before React starts.
    <html
      lang="en"
      className={fontVariables}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <HeadScript />
      </head>
      <body>
        <Menu site={{ logo, name, mainSite }} groups={groups} search={addressOfSearch(url)} />
        {children}
        <Reveals />
        <PointerEffects />
      </body>
    </html>
  );
}
