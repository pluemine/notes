import type { DrawingOf } from '@/content/chapter';
import { readFormula } from './formula';

type Size = (x: number) => number;
type Point = readonly [x: number, y: number];

const steps = 400;

/** The area between a curve and the x-axis from one place to another. Below the axis it is minus. */
export function areaUnder(height: Size, from: number, to: number): number {
  const step = (to - from) / steps;
  let sum = height(from) + height(to);
  for (let index = 1; index < steps; index += 1) {
    sum += (index % 2 === 1 ? 4 : 2) * height(from + index * step);
  }
  return (sum * step) / 3;
}

/** Places at equal steps from one to another, both of them included. */
export const spread = (from: number, to: number, count: number): number[] =>
  Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);

/** Places from one to another that stand closer together near both ends, where a curve can be steep. */
export const spreadToEnds = (from: number, to: number, count: number): number[] =>
  spread(0, Math.PI, count).map((turn) => from + ((to - from) * (1 - Math.cos(turn))) / 2);

/** An area in x that turns into the same area in u. */
export function readSwap({
  before,
  inside,
  after,
  start,
  end,
}: DrawingOf<'swap'>['curves'][number]) {
  const [height, inner, final] = [readFormula(before), readFormula(inside), readFormula(after)];
  /** Where a place of x stands for a share of the way from x to u. */
  const across = (x: number, way: number) => (1 - way) * x + way * inner(x)[0];
  /** What a tiny width is multiplied by, the height is divided by, so the area stays. */
  const up = (x: number, way: number) => {
    const [u, stretch] = inner(x);
    return way === 1 ? final(u)[0] : height(x)[0] / (1 - way + way * stretch);
  };
  return {
    area: areaUnder((x) => height(x)[0], start, end),
    across,
    pointAt: (x: number, way: number): Point => [across(x, way), up(x, way)],
  };
}

/** A curve of one size over another, and the two areas that it cuts their rectangle into. */
export function readTrade({ first, second, start }: DrawingOf<'trade'>['curves'][number]) {
  const [u, v] = [readFormula(first), readFormula(second)];
  return {
    pointAt: (x: number): Point => [v(x)[0], u(x)[0]],
    /** The area under the curve, which is asked for, and the one at its left. */
    areasAt: (x: number) => ({
      wanted: areaUnder((at) => u(at)[0] * v(at)[1], start, x),
      rest: areaUnder((at) => v(at)[0] * u(at)[1], start, x),
    }),
  };
}

/** The sum of some curves, where each one after the first can be added in part. */
export function readSplit({ pieces, over: [from, to] }: DrawingOf<'split'>['curves'][number]) {
  const heights = pieces.map(({ formula }) => {
    const read = readFormula(formula);
    return (x: number) => read(x)[0];
  });
  const areas = heights.map((height) => areaUnder(height, from, to));
  /** How much of a piece is added for a share of the way. They come one after another. */
  const shareOf = (index: number, way: number) =>
    Math.min(1, Math.max(0, way * (pieces.length - 1) - index + 1));
  const sum = (values: number[], way: number) =>
    values.reduce((total, value, index) => total + value * shareOf(index, way), 0);
  return {
    heights,
    areas,
    sumAt: (x: number, way: number) =>
      sum(
        heights.map((height) => height(x)),
        way,
      ),
    areaAt: (way: number) => sum(areas, way),
  };
}
