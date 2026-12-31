'use client';

import { ArrowUpRight, ChevronDown, House, PanelLeftClose, Search as Glass } from 'lucide';
import { usePathname } from 'next/navigation';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { FieldColor, Site } from '@/content/schema';
import { MenuLines } from '@/ui/header/menu-lines';
import { Icon } from '@/ui/icon/icon';
import { Link } from '@/ui/link/link';
import { ThemeButton, ThemeSegments } from '@/ui/theme/theme-controls';
import { isSamePage } from '../addresses';
import { toPlace, useCurrentPlace } from '../chapter/place';
import { colorOf } from '../color';
import { Search } from '../search/search';
import styles from './menu.module.css';

export interface MenuGroup {
  id: string;
  name: string;
  links: {
    href: string;
    name: string;
    color: FieldColor;
    chapters: { href: string; name: string; places: { id: string; name: string }[] }[];
  }[];
}

interface MenuProps {
  site: Pick<Site, 'logo' | 'name' | 'mainSite'>;
  groups: MenuGroup[];
  /** The address of what the search looks through. */
  search: string;
}

/** The windows that have room for the names beside the page. */
const wide = '(width >= 1280px)';

/**
 * Changes the room beside the menu at once, and lets the page glide to its new place together with
 * the panel. The page is laid out once, not in every frame.
 */
function moveBeside(panel: HTMLElement | null, change: () => void) {
  const page = document.getElementById('main')?.parentElement;
  const before = page?.getBoundingClientRect().left ?? 0;
  flushSync(change);
  if (!page || !panel) return;
  const { left } = page.getBoundingClientRect();
  const { transitionDuration, transitionTimingFunction } = getComputedStyle(panel);
  page.animate([{ transform: `translateX(${before - left}px)` }, { transform: 'none' }], {
    duration: parseFloat(transitionDuration) * 1000,
    easing: transitionTimingFunction,
  });
}

/** A list that hangs on a line. It fades and folds together when it is not needed. */
function Branch({ isOpen, children }: { isOpen: boolean; children: ReactNode }) {
  return (
    <div className={styles.fold} data-open={isOpen}>
      <div>
        <ul className={styles.branch}>{children}</ul>
      </div>
    </div>
  );
}

/**
 * The way to every page: a strip of icons that opens into names. The strip stays where it is and
 * the names open in a dialog over it, with the same icons in the same places. Beside a subject, on a
 * wide window, the names are part of the page and stay open until they are folded.
 */
export function Menu({ site, groups, search }: MenuProps) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const finder = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // What the visitor did last with the names beside the page.
  const [fold, setFold] = useState<'folded' | 'unfolded'>();
  const isFolded = fold === 'folded';
  const isIn = (href: string) => `${pathname}/`.startsWith(href);
  const chapterHere = groups
    .flatMap(({ links }) => links.flatMap(({ chapters }) => chapters))
    .find(({ href }) => isSamePage(href, pathname));
  const placeHere = useCurrentPlace(chapterHere?.places.map(({ id }) => id) ?? []);
  const isBeside = groups.some(({ links }) => links.some(({ href }) => isIn(href)));
  const isDocked = isBeside && !isFolded;

  const open = () => {
    if (!dialog.current) return;
    if (isFolded && matchMedia(wide).matches) {
      moveBeside(panel.current, () => {
        setFold('unfolded');
      });
      return;
    }
    // A dialog that is part of the page has to leave it before it can cover it.
    dialog.current.open = false;
    dialog.current.showModal();
    setIsOpen(true);
  };
  const close = () => {
    if (isOpen) dialog.current?.close();
  };
  const openSearch = () => {
    close();
    if (finder.current?.open === false) finder.current.showModal();
  };
  const press = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (finder.current?.open) finder.current.close();
    else openSearch();
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      press(event);
    };
    addEventListener('keydown', listen);
    return () => {
      removeEventListener('keydown', listen);
    };
  }, []);
  const current = (href: string) => (isSamePage(href, pathname) ? 'page' : undefined);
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
          onClick={open}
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
        <button
          type="button"
          title="Search"
          aria-label="Search"
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          className={styles.control}
          onClick={openSearch}
        >
          <Icon node={Glass} />
        </button>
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
        open={isDocked}
        data-docked={isBeside && !isOpen}
        data-moves={fold !== undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onClose={(event) => {
          setIsOpen(false);
          event.currentTarget.open = isDocked;
        }}
      >
        <div ref={panel} className={styles.panel}>
          <div className={styles.top}>
            {isBeside && !isOpen ? (
              <>
                {logo}
                <button
                  type="button"
                  className={styles.control}
                  aria-label="Fold menu"
                  title="Fold menu"
                  onClick={() => {
                    moveBeside(panel.current, () => {
                      setFold('folded');
                    });
                  }}
                >
                  <Icon node={PanelLeftClose} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={styles.control}
                  aria-label="Close menu"
                  onClick={close}
                >
                  <MenuLines isCross={isOpen} />
                </button>
                {logo}
              </>
            )}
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
          <button
            type="button"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            className={styles.row}
            onClick={openSearch}
          >
            <Icon node={Glass} />
            Search
            <kbd className={styles.keys}>⌘K</kbd>
          </button>
          {groups.length > 0 && (
            <nav aria-label="Subjects" className={styles.list}>
              {groups.map(({ id, name, links }) => (
                <details key={id} open>
                  <summary>
                    {name}
                    <Icon node={ChevronDown} size={16} />
                  </summary>
                  <ul>
                    {links.map(({ href, name: subject, color, chapters }) => (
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
                        <Branch isOpen={isIn(href)}>
                          {chapters.map((chapter) => {
                            const isHere = chapter === chapterHere;
                            return (
                              <li key={chapter.href}>
                                <Link
                                  href={chapter.href}
                                  aria-current={current(chapter.href)}
                                  className={styles.leaf}
                                  data-control=""
                                  onClick={(event) => {
                                    close();
                                    const [first] = chapter.places;
                                    if (isHere && first) toPlace(first.id)(event);
                                  }}
                                >
                                  {chapter.name}
                                </Link>
                                <Branch isOpen={isHere}>
                                  {chapter.places.map((place, index) => (
                                    <li key={place.id}>
                                      <Link
                                        href={`${isHere ? '' : chapter.href}#${place.id}`}
                                        aria-current={
                                          isHere && index === placeHere ? 'step' : undefined
                                        }
                                        className={styles.leaf}
                                        data-control=""
                                        onClick={(event) => {
                                          close();
                                          if (isHere) toPlace(place.id)(event);
                                        }}
                                      >
                                        {place.name}
                                      </Link>
                                    </li>
                                  ))}
                                </Branch>
                              </li>
                            );
                          })}
                        </Branch>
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

      <Search dialog={finder} source={search} />
    </>
  );
}
