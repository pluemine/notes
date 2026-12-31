'use client';

import { useSyncExternalStore, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

const changes = ['popstate', 'hashchange', 'place'];
let last = '';

/** The place in the address. The link that skips to the content is not a place of a chapter. */
function read() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id !== 'main') last = id;
  return last;
}

function subscribe(listener: () => void) {
  for (const change of changes) addEventListener(change, listener);
  return () => {
    for (const change of changes) removeEventListener(change, listener);
  };
}

/** Tells everything that shows the place to read it again. */
export const announcePlace = () => dispatchEvent(new Event('place'));

/** Which of the places of a chapter the address names. Without one it is the first, 0. */
export function useCurrentPlace(ids: string[]) {
  const place = useSyncExternalStore(subscribe, read, () => '');
  return Math.max(0, ids.indexOf(place));
}

/** Shows a place of the chapter that is open, and gives it an address of its own. */
export function showPlace(id: string) {
  if (id === read()) {
    scrollTo({ top: 0 });
    return;
  }
  const show = () => {
    history.pushState(null, '', `#${encodeURIComponent(id)}`);
    flushSync(announcePlace);
    document.getElementById(id)?.focus({ preventScroll: true });
  };
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isStill || !('startViewTransition' in document)) {
    show();
    return;
  }
  // The next place can be asked for before this one has faded in.
  document.startViewTransition(show).ready.catch(() => undefined);
}

/** For a link to a place on this page. A new tab or window still opens the address. */
export const toPlace = (id: string) => (event: MouseEvent) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPlace(id);
};
