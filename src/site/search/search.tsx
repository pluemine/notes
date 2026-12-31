'use client';

import { CornerDownLeft, Search as Glass, X } from 'lucide';
import { usePathname } from 'next/navigation';
import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { readEntries } from '@/content/search';
import type { Entry } from '@/content/search';
import { Icon } from '@/ui/icon/icon';
import { Link } from '@/ui/link/link';
import { isSamePage } from '../addresses';
import { toPlace } from '../chapter/place';
import styles from './search.module.css';

type Find = ReturnType<typeof readEntries>;

/** As many as a small window shows without much scrolling. */
const most = 8;

/** A dialog that finds a subject, a chapter or a part while the visitor types. */
export function Search({
  dialog,
  source,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  /** The address of the file with everything that can be found. */
  source: string;
}) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const [find, setFind] = useState<Find>();
  const [hasFailed, setHasFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(0);
  const found: Entry[] = find?.(query, most) ?? [];
  const isEmpty = query.trim() === '';

  const close = () => dialog.current?.close();

  const load = async () => {
    if (find) return;
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error(response.statusText);
      const read = readEntries((await response.json()) as Entry[]);
      setFind(() => read);
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  };

  const choose = (index: number) => {
    setChosen(index);
    list.current?.children[index]?.scrollIntoView({ block: 'nearest' });
  };
  const press = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || found.length === 0) return;
    if (event.key === 'ArrowDown') choose((chosen + 1) % found.length);
    else if (event.key === 'ArrowUp') choose((chosen + found.length - 1) % found.length);
    else if (event.key === 'Enter') list.current?.children[chosen]?.querySelector('a')?.click();
    else return;
    event.preventDefault();
  };

  const says = hasFailed
    ? 'The search could not be loaded. Close it and try again.'
    : isEmpty
      ? 'Try a name, such as chain rule or washer.'
      : find && found.length === 0
        ? 'Nothing found. Try another word.'
        : '';

  return (
    <dialog
      ref={dialog}
      aria-label="Search"
      className={styles.dialog}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onClose={() => {
        setQuery('');
        setChosen(0);
      }}
    >
      <div className={styles.box}>
        <div className={styles.field}>
          <Icon node={Glass} />
          <input
            type="text"
            role="combobox"
            aria-label="Search"
            aria-expanded={found.length > 0}
            aria-controls="search-results"
            aria-activedescendant={found.length > 0 ? `search-result-${chosen}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Search"
            value={query}
            onFocus={() => void load()}
            onChange={(event) => {
              setQuery(event.target.value);
              setChosen(0);
            }}
            onKeyDown={press}
          />
          <button type="button" aria-label="Close search" onClick={close}>
            <Icon node={X} />
          </button>
        </div>
        <ul ref={list} id="search-results" role="listbox" aria-label="Results">
          {found.map(({ href, name, where, terms }, index) => {
            const [page = '', place] = href.split('#');
            return (
              <li
                key={href}
                id={`search-result-${index}`}
                role="option"
                aria-selected={index === chosen}
              >
                <Link
                  href={href}
                  tabIndex={-1}
                  data-control=""
                  onClick={(event) => {
                    close();
                    if (place && isSamePage(page, pathname)) toPlace(place)(event);
                  }}
                >
                  <span className={styles.name}>
                    <span>{name}</span>
                    {terms.length > 0 && <small>{terms.join(', ')}</small>}
                  </span>
                  <small>{where}</small>
                  <Icon node={CornerDownLeft} size={16} />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className={styles.says} role="status">
          {says}
        </p>
      </div>
    </dialog>
  );
}
