import type { DrawingOf } from '@/content/chapter';
import { areaUnder, spread, spreadToEnds } from './area';
import { readFormula } from './formula';

export type Point = readonly [x: number, y: number];

/** How narrow the circle looks that a place draws on its way round the axis. */
const flatness = 0.3;
const detail = 48;

/** An area between two edges. When it lies, both are measured across, over the places of y. */
export function readBetween({
  first,
  second,
  over: [from, to],
  isLying,
}: Pick<DrawingOf<'between'>['curves'][number], 'first' | 'second' | 'over' | 'isLying'>) {
  const [one, other] = [readFormula(first), readFormula(second)];
  const place = (along: number, size: number): Point => (isLying ? [size, along] : [along, size]);
  const firstAt = (along: number) => place(along, one(along)[0]);
  const secondAt = (along: number) => place(along, other(along)[0]);
  return {
    firstAt,
    secondAt,
    /** The first edge less the second. It is minus where they have changed places. */
    gapAt: (along: number) => one(along)[0] - other(along)[0],
    /** The corners of the area from its start to a place. */
    edgesTo: (end = to, start = from): Point[] => {
      const places = spreadToEnds(start, end, detail);
      return [...places.map(firstAt), ...places.reverse().map(secondAt)];
    },
  };
}

/** The area from the start to a place, where each strip counts as it is, never as minus. */
export function areaBetween(gap: (along: number) => number, places: readonly number[]): number {
  return places
    .slice(1)
    .reduce(
      (total, place, index) => total + Math.abs(areaUnder(gap, places[index] ?? place, place)),
      0,
    );
}

/** The solid that comes when an area turns about an upright or a level line. */
export function readTurn(example: DrawingOf<'turn'>['curves'][number]) {
  const { over, axis, at, isLying = false } = example;
  const { firstAt, secondAt, edgesTo } = readBetween(example);
  const isLevel = 'y' in axis;
  const line = isLevel ? axis.y : axis.x;
  const distance = ([x, y]: Point) => (isLevel ? y : x) - line;

  /** Where a place of the area is after a turn by some degrees. */
  const turned = (place: Point, degrees: number): Point => {
    const angle = (degrees * Math.PI) / 180;
    const [x, y] = place;
    const [up, aside] = [
      distance(place) * Math.cos(angle),
      distance(place) * Math.sin(angle) * flatness,
    ];
    return isLevel ? [x - aside, line + up] : [line + up, y - aside];
  };
  const ringOf = (place: Point, from: number, to: number) =>
    spread(from, to, Math.max(1, Math.ceil(Math.abs(to - from) / 5))).map((degrees) =>
      turned(place, degrees),
    );

  /** A strip across the axis draws a disc or a ring. One along the axis draws a shell. */
  const isAcross = isLying !== isLevel;
  const radii = (along: number) =>
    [distance(firstAt(along)), distance(secondAt(along))].map(Math.abs) as [number, number];
  const lengthAt = (along: number) => {
    const [[x, y], [u, v]] = [firstAt(along), secondAt(along)];
    return Math.abs(x - u + y - v);
  };
  const slice = (along: number) => {
    const [one, other] = radii(along);
    return isAcross
      ? Math.PI * Math.abs(one ** 2 - other ** 2)
      : 2 * Math.PI * one * lengthAt(along);
  };
  const [one, other] = radii(at);

  return {
    isLevel,
    line,
    isAcross,
    turned,
    edges: edgesTo(),
    /** The strip that is followed on its way round. */
    strip: [firstAt(at), secondAt(at)] as const,
    /** The outer and the inner radius of a ring, or the radius and the length of a shell. */
    sizes: isAcross
      ? ([Math.max(one, other), Math.min(one, other)] as const)
      : ([one, lengthAt(at)] as const),
    volume: areaUnder(slice, ...over),
    /** The corners that hold the area, whose circles are the edges of the solid. */
    corners: over.flatMap((along) => [firstAt(along), secondAt(along)]),
    ringOf,
    /** What the strip has drawn. Each half of the way round is a surface of its own. */
    sweepOf: (degrees: number): Point[][] =>
      [0, 180]
        .filter((start) => degrees > start)
        .map((start) => {
          const end = Math.min(degrees, start + 180);
          return [
            ...ringOf(firstAt(at), start, end),
            ...ringOf(secondAt(at), start, end).reverse(),
          ];
        }),
  };
}

/** How often the pieces along a curve are cut in half on the way from one piece to many. */
const halvings = 6;

/** A curve that is followed by straight pieces. New corners rise from the pieces to the curve. */
export function readLength({ formula, over }: DrawingOf<'length'>['curves'][number]) {
  const read = readFormula(formula);
  const place = (x: number): Point => [x, read(x)[0]];
  const lengthOf = (corners: readonly Point[]) =>
    corners.slice(1).reduce((total, [x, y], index) => {
      const [u, v] = corners[index] ?? [x, y];
      return total + Math.hypot(x - u, y - v);
    }, 0);
  return {
    lengthOf,
    /** The corners for a share of the way, and how many pieces there are. */
    cornersAt: (way: number) => {
      const level = way * halvings;
      const done = Math.min(halvings, Math.floor(level));
      const old = spread(...over, 2 ** done).map(place);
      const share = level - done;
      if (share <= 0) return { corners: old, count: 2 ** done };
      const corners = old.flatMap((corner, index): Point[] => {
        const next = old[index + 1];
        if (!next) return [corner];
        const [x, chord] = [(corner[0] + next[0]) / 2, (corner[1] + next[1]) / 2];
        return [corner, [x, chord + (place(x)[1] - chord) * share]];
      });
      return { corners, count: 2 ** (done + 1) };
    },
    length: lengthOf(spread(...over, 4096).map(place)),
  };
}
