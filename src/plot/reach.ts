import type { DrawingOf } from '@/content/chapter';
import { readFormula } from './formula';

/** How near a wall the place comes, as a share of its way. */
const nearest = 1e-3;
/** The place that is looked up once more, far out or very close to a wall. */
const [far, close] = [1000, 1e-6];

/** A place that goes from its start to a wall, or out of the frame, and the area behind it. */
export function readSide({
  start,
  end,
  isWall,
  area,
}: DrawingOf<'reach'>['curves'][number]['sides'][number]) {
  const read = readFormula(area);
  const areaAt = (x: number) => read(x)[0];
  const direction = Math.sign(end - start);
  const last = isWall ? end - (end - start) * nearest : end;
  const beyond = isWall ? end - direction * close : direction * far;
  return {
    /** The last place in the drawing. A wall itself is never reached. */
    last,
    placeAt: (way: number) => start + (last - start) * way,
    areaAt,
    beyond: { x: beyond, area: areaAt(beyond) },
  };
}

/** The areas under one over x to the power p, from 0 to 1 and from 1 on, where they have a size. */
export const powerAreas = (p: number): { near: number | undefined; far: number | undefined } => ({
  near: p < 1 ? 1 / (1 - p) : undefined,
  far: p > 1 ? 1 / (p - 1) : undefined,
});
