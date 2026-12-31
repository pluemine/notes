import { spreadToEnds } from '@/plot/area';
import type { Formula } from '@/plot/formula';

/** The piece of the plane that a plot shows. */
export interface Frame {
  from: number;
  to: number;
  bottom: number;
  top: number;
}

/** Where something stands in a plot, in hundredths of its width and of its height from the top. */
export const acrossIn = ({ from, to }: Frame, x: number) => ((x - from) / (to - from)) * 100;
export const downIn = ({ bottom, top }: Frame, y: number) => ((top - y) / (top - bottom)) * 100;

/** Whether a height is shown in the plot. */
export const isInside = ({ bottom, top }: Frame, y: number) => y >= bottom && y <= top;

const samples = 320;

/** The line of a curve between two places. It is lifted where the curve has no value. */
export function pathOf(formula: Formula, frame: Frame, from = frame.from, to = frame.to): string {
  const height = frame.top - frame.bottom;
  let path = '';
  let last: number | undefined;
  for (let step = 0; step <= samples; step += 1) {
    const x = from + ((to - from) * step) / samples;
    const [y] = formula(x);
    const isDrawn = Number.isFinite(y) && Math.abs(y) < height * 20;
    const isJump =
      last !== undefined && Math.sign(y) !== Math.sign(last) && Math.abs(y - last) > height;
    if (!isDrawn) {
      last = undefined;
      continue;
    }
    const isStart = last === undefined || isJump;
    path += `${isStart ? 'M' : 'L'}${acrossIn(frame, x).toFixed(2)} ${downIn(frame, y).toFixed(2)}`;
    last = y;
  }
  return path;
}

/** The corners of a surface, as a polygon wants them. */
export const cornersOf = (frame: Frame, places: readonly (readonly [x: number, y: number])[]) =>
  places
    .map(([x, y]) => `${acrossIn(frame, x).toFixed(2)},${downIn(frame, y).toFixed(2)}`)
    .join(' ');

/** A line through some places. */
export const lineOf = (frame: Frame, places: readonly (readonly [x: number, y: number])[]) =>
  `M${places
    .map(([x, y]) => `${acrossIn(frame, x).toFixed(2)} ${downIn(frame, y).toFixed(2)}`)
    .join('L')}`;

/** The corners of the area between a curve and the x-axis, or another curve. */
export const areaOf = (
  height: (x: number) => number,
  frame: Frame,
  from: number,
  to: number,
  floor: (x: number) => number = () => 0,
) => {
  const places = spreadToEnds(from, to, 120);
  // A curve that goes up without end is cut off well outside the frame.
  const room = 4 * (frame.top - frame.bottom);
  const inReach = (y: number) => Math.min(frame.top + room, Math.max(frame.bottom - room, y));
  return cornersOf(frame, [
    ...places.map((x) => [x, inReach(height(x))] as const),
    ...places.reverse().map((x) => [x, floor(x)] as const),
  ]);
};

/** A short piece of the tangent, about as long on the page wherever it stands. */
export function tangentOf(formula: Formula, frame: Frame, x: number) {
  const [y, slope] = formula(x);
  if (!Number.isFinite(slope)) return undefined;
  const rise = (slope * (frame.to - frame.from)) / (frame.top - frame.bottom);
  // A plot is about twice as wide as it is high.
  const reach = (0.15 * (frame.to - frame.from)) / Math.hypot(1, rise / 2);
  return {
    x1: acrossIn(frame, x - reach),
    y1: downIn(frame, y - slope * reach),
    x2: acrossIn(frame, x + reach),
    y2: downIn(frame, y + slope * reach),
  };
}
