import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import type { Frame } from '../plot/frame';
import { ease } from './easing';
import { useFrames } from './use-frames';

/** The time from one end of the curve to the other, in milliseconds. */
const journey = 6500;
/** How near a stop, as a share of the width, the point is taken to be on it. */
const reach = 0.012;
/** How far from a stop, as a share of the width, the point begins to slow down. */
const brake = 0.09;
const slowest = 0.12;
/** How much faster than the journey the way back is, when it only goes one way. */
const rewind = 6;

interface Place {
  x: number;
}

/** The place that the point is on, if it is near enough to one. */
export const nearIn = <Item extends Place>(
  { from, to }: Frame,
  places: readonly Item[],
  x: number,
): Item | undefined => places.find((place) => Math.abs(place.x - x) < (to - from) * reach);

/**
 * A point goes from one end to the other and back, or quickly back to start again, until the visitor takes
 * hold of it.
 */
export function useJourney(
  stage: RefObject<HTMLElement | null>,
  { from, to }: Frame,
  /** The places where there is something to read. */
  stops: readonly Place[],
  start: number,
  isOneWay = false,
) {
  const [x, setX] = useState(start);
  const [isMine, setIsMine] = useState(false);
  const direction = useRef(1);
  const width = to - from;
  const inside = (place: number) => Math.min(to, Math.max(from, place));

  useFrames(stage, !isMine, (step) => {
    // The point slows down where there is something to read, and where it turns back.
    const isRewinding = isOneWay && direction.current < 0;
    const places = [from, to, ...(isRewinding ? [] : stops.map((stop) => stop.x))];
    const distance = Math.min(...places.map((place) => Math.abs(place - x))) / width;
    const speed = slowest + (1 - slowest) * ease(distance / brake);
    const pace = speed * (isRewinding ? rewind : 1);
    const next = x + ((direction.current * width * step) / journey) * pace;
    if (next <= from || next >= to) direction.current *= -1;
    setX(inside(next));
  });

  const move = (place: number) => {
    setIsMine(true);
    setX(inside(place));
  };
  const moveTo = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    move(from + ((event.clientX - box.left) / box.width) * width);
  };

  return {
    x,
    /** The visitor has moved the point. */
    isMine,
    move,
    restart: (place: number) => {
      setX(place);
      setIsMine(false);
      direction.current = 1;
    },
    /** What the plot needs, so that the point can be dragged along it. */
    drag: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        moveTo(event);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (event.buttons > 0) moveTo(event);
      },
    },
  };
}
