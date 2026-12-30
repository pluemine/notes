'use client';

import { ArrowUpRight, ChevronDown, House } from 'lucide';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import type { FieldColor, Site } from '@/content/schema';
import { MenuLines } from '@/ui/header/menu-lines';
import { Icon } from '@/ui/icon/icon';
import { Link } from '@/ui/link/link';
import { ThemeButton, ThemeSegments } from '@/ui/theme/theme-controls';
import { colorOf } from '../color';
import styles from './menu.module.css';

export interface MenuGroup {
  id: string;
  name: string;
  links: { href: string; name: string; color: FieldColor }[];
}

interface MenuProps {
  site: Pick<Site, 'logo' | 'name' | 'mainSite'>;
  groups: MenuGroup[];
}

/**
 * The way to every page: a strip of icons that opens into names. The strip stays where it is and
 * the names open in a dialog over it, with the same icons in the same places.
 */
export function Menu({ site, groups }: MenuProps) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    dialog.current?.close();
  };
  const current = (href: string) => (href === pathname ? 'page' : undefined);
  const logo = (
    <Link href="/" className={styles.logo} data-control="" onClick={close}>
      {site.logo}
      <span>{site.name}</span>
    </Link>
  );

  return (
    <>
      <nav aria-label="Menu" className={styles.strip}>
        <button
          type="button"
          className={styles.control}
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal();
            setIsOpen(true);
          }}
        >
          <MenuLines isCross={isOpen} />
        </button>
        {logo}
        <Link
          href="/"
          title="Home"
          aria-label="Home"
          aria-current={current('/')}
          className={styles.control}
          data-control=""
        >
          <Icon node={House} />
        </Link>
        <Link
          href={site.mainSite}
          target="_self"
          title="Main site"
          aria-label="Main site"
          className={`${styles.control} ${styles.end}`}
          data-control=""
        >
          <Icon node={ArrowUpRight} />
        </Link>
        <div className={styles.theme}>
          <ThemeButton />
        </div>
      </nav>

      <dialog
        ref={dialog}
        aria-label="Menu"
        className={styles.dialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={() => {
          setIsOpen(false);
        }}
      >
        <div className={styles.panel}>
          <div className={styles.top}>
            <button
              type="button"
              className={styles.control}
              aria-label="Close menu"
              onClick={close}
            >
              <MenuLines isCross={isOpen} />
            </button>
            {logo}
          </div>
          <Link
            href="/"
            aria-current={current('/')}
            className={styles.row}
            data-control=""
            onClick={close}
          >
            <Icon node={House} />
            Home
          </Link>
          {groups.length > 0 && (
            <nav aria-label="Subjects" className={styles.list}>
              {groups.map(({ id, name, links }) => (
                <details key={id} open>
                  <summary>
                    {name}
                    <Icon node={ChevronDown} size={16} />
                  </summary>
                  <ul>
                    {links.map(({ href, name: subject, color }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          aria-current={current(href)}
                          className={styles.row}
                          data-control=""
                          onClick={close}
                        >
                          <i className={styles.dot} style={colorOf(color)} />
                          {subject}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </nav>
          )}
          <Link
            href={site.mainSite}
            target="_self"
            className={`${styles.row} ${styles.end}`}
            data-control=""
          >
            <Icon node={ArrowUpRight} />
            Main site
          </Link>
          <ThemeSegments />
        </div>
      </dialog>
    </>
  );
}
