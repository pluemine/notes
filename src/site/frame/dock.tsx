import { ArrowLeft, ArrowRight } from 'lucide';
import type { MouseEventHandler } from 'react';
import { ButtonLink } from '@/ui/button/button';
import { Icon } from '@/ui/icon/icon';
import { Link } from '@/ui/link/link';
import styles from './dock.module.css';

export interface Way {
  href: string;
  /** For a way that stays on the page. */
  onClick?: MouseEventHandler;
  /** What the button does, such as `Next`. */
  does: string;
  /** Where it leads. It shows where there is room for it. */
  name?: string;
  /** It leads away while there is still something to do here. */
  isQuiet?: boolean | undefined;
  /** There is nowhere to go. The button fades away and keeps its place. */
  isOff?: boolean;
}

/**
 * The bar at the bottom of a page: the way back at the left, where the visitor is, and the way on at
 * the right. On a page without a way back the name stands at the left.
 */
export function Dock({
  label,
  back,
  name,
  href,
  count,
  next,
}: {
  label: string;
  back?: Way;
  name: string;
  /** The page that the name leads to. */
  href?: string;
  count: string;
  next: Way;
}) {
  return (
    <nav aria-label={label} className={styles.dock} data-dock="">
      <div className={`container ${styles.row}`} data-both={back && ''}>
        {back && (
          <ButtonLink
            href={back.href}
            onClick={back.onClick}
            look="outlined"
            className={styles.back}
            data-off={back.isOff}
            aria-label={`${back.does}: ${back.name ?? name}`}
            title={back.name}
          >
            <Icon node={ArrowLeft} size={18} />
            <span>{back.does}</span>
          </ButtonLink>
        )}
        <p className={styles.place}>
          {href ? (
            <Link href={href} data-control="">
              {name}
            </Link>
          ) : (
            <span>{name}</span>
          )}
          <small>{count}</small>
        </p>
        <ButtonLink
          href={next.href}
          onClick={next.onClick}
          look={next.isQuiet ? 'outlined' : 'filled'}
          className={styles.next}
        >
          <span>
            {next.does}
            {next.name && <span className={styles.name}>: {next.name}</span>}
          </span>
          <Icon node={ArrowRight} size={18} />
        </ButtonLink>
      </div>
    </nav>
  );
}
