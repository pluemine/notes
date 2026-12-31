'use client';

import { useEffect, useEffectEvent } from 'react';
import { Dock, type Way } from '../frame/dock';
import { showPlace, toPlace, useCurrentPlace } from './place';

/** Keys that already do something where they are pressed, such as moving a slider. */
const isTaken = (target: EventTarget | null) =>
  target instanceof Element && target.closest('input, dialog') !== null;

const wayTo = (does: string, { id, name }: { id: string; name: string }): Way => ({
  href: `#${id}`,
  does,
  name,
  onClick: toPlace(id),
});

/** The bar of a chapter: one part back, one part on, and after the last part the next page. */
export function ChapterDock({
  name,
  href,
  places,
  next,
}: {
  name: string;
  /** The page with all chapters. */
  href: string;
  /** The parts of the chapter in order. */
  places: { id: string; name: string; hasQuestions: boolean }[];
  /** Where to go after the last part. */
  next: Way;
}) {
  const current = useCurrentPlace(places.map(({ id }) => id));
  const previous = places[current - 1];
  const following = places[current + 1];
  // At the first part the button fades away, so it still needs a place to name.
  const back = previous ?? places[0];

  const press = useEffectEvent((event: KeyboardEvent) => {
    const place = { ArrowRight: following, ArrowLeft: previous }[event.key];
    if (!place || event.altKey || event.ctrlKey || event.metaKey || isTaken(event.target)) return;
    showPlace(place.id);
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

  return (
    <Dock
      label="Chapter"
      back={back && { ...wayTo('Previous', back), isOff: !previous }}
      name={name}
      href={href}
      count={`${String(current + 1)} of ${String(places.length)}`}
      next={{
        ...(following ? wayTo('Next', following) : next),
        // The questions come first, and then the way on.
        isQuiet: places[current]?.hasQuestions,
      }}
    />
  );
}
