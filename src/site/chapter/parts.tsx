'use client';

import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { replayIn } from '@/ui/reveal/reveals';
import styles from './parts.module.css';
import { announcePlace, useCurrentPlace } from './place';

const never = () => () => undefined;

/**
 * The parts of a chapter, one at a time. The page holds all of them until it runs, and shows the
 * one in the address. After that a part is there only while it is shown, so its drawing starts from
 * the beginning. The questions stay, because they keep the answers.
 */
export function Parts({
  ids,
  questions,
  children,
}: {
  /** The places of the chapter in order. Those with questions are the last. */
  ids: string[];
  questions: ReactNode[];
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef<number>(undefined);
  const isRunning = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const current = useCurrentPlace(ids);
  const parts = Children.toArray(children);

  useLayoutEffect(() => {
    if (!isRunning || shown.current === current) return;
    scrollTo({ top: 0, behavior: 'instant' });
    // What arrives with the page itself is played by the page.
    if (shown.current !== undefined && box.current) replayIn(box.current);
    shown.current = current;
  }, [isRunning, current]);

  // The address is not there yet while a page that was opened from another one is built.
  useEffect(() => {
    announcePlace();
  }, []);

  return (
    <div ref={box} className={styles.parts} data-running={isRunning || undefined}>
      {parts.filter((_, index) => !isRunning || index === current)}
      {questions.map((item, index) => (
        <div
          key={index}
          className={styles.practice}
          hidden={isRunning && current !== parts.length + index}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
