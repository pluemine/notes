import type { ReactNode } from 'react';
import { getContent } from '@/content/read';
import { ButtonLink } from '@/ui/button/button';
import { Light } from '@/ui/light/light';
import styles from './site-page.module.css';

/** The frame of every page beside the menu: the light, what the page is about, and the footer. */
export function SitePage({ children }: { children: ReactNode }) {
  const { site } = getContent();
  return (
    <div className={styles.page}>
      <ButtonLink href="#main" className={styles.skip}>
        Skip to content
      </ButtonLink>
      <Light at="top" />
      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        © {new Date().getFullYear()} {site.author}
      </footer>
    </div>
  );
}
