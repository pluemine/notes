import { useState, type RefObject } from 'react';
import { ease } from './easing';
import { useFrames } from './use-frames';

/** The times of the way there, the rest at the end, the way back and the rest at the start. */
const [there, rest, back, pause] = [5000, 1800, 2200, 700];

/** How far the point is at a time, as a share of the way. */
const wayAt = (time: number) =>
  time < there + rest ? ease(time / there) : 1 - ease((time - there - rest) / back);

/** Something comes closer, rests there and goes back, until the visitor takes hold of it. */
export function useApproach(stage: RefObject<HTMLElement | null>) {
  const [time, setTime] = useState(0);
  // Where the visitor put it, as a share of the way.
  const [mine, setMine] = useState<number>();
  const isMine = mine !== undefined;

  useFrames(stage, !isMine, (step) => {
    setTime((time + step) % (there + rest + back + pause));
  });

  return {
    /** How close it is, from 0 to 1. */
    way: mine ?? wayAt(time),
    /** The visitor has moved it. */
    isMine,
    move: setMine,
    restart: () => {
      setTime(0);
      setMine(undefined);
    },
  };
}
