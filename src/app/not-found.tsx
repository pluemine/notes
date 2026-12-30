import type { Metadata } from 'next';
import { Opening } from '@/site/frame/opening';
import { SitePage } from '@/site/frame/site-page';
import { ButtonLink } from '@/ui/button/button';
import styles from './not-found.module.css';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <SitePage>
      <div className={`container ${styles.notice}`}>
        <Opening title="There is nothing here to read." text="This address has no page." />
        <ButtonLink href="/">Return home</ButtonLink>
      </div>
    </SitePage>
  );
}
