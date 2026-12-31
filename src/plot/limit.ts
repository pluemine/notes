import type { DrawingOf } from '@/content/chapter';
import { readFormula, type Formula } from './formula';

type Example = DrawingOf<'limit'>['curves'][number];
type Shows = DrawingOf<'limit'>['shows'];

const meet: Record<Shows, (first: number, second: number) => number> = {
  over: (first, second) => first / second,
  times: (first, second) => first * second,
  minus: (first, second) => first - second,
  power: (first, second) => first ** second,
};

/** The two sizes of a limit, what is made of them, and where x is on its way to the place. */
export function readLimit(shows: Shows, { zoomsAt, start, end, ...example }: Example) {
  const first = readFormula(example.first);
  const second = readFormula(example.second);
  const result = (x: number) => meet[shows](first(x)[0], second(x)[0]);

  /** The place of x for a share of the way. With a zoom each step makes the distance a share of it. */
  const placeAt = (way: number) =>
    zoomsAt === undefined
      ? start + (end - start) * way
      : zoomsAt + (start - zoomsAt) * ((end - zoomsAt) / (start - zoomsAt)) ** way;

  const heightAt = (x: number) => Math.max(Math.abs(first(x)[0]), Math.abs(second(x)[0]));

  /** The frame for a place of x. A zoom keeps x and the larger size where they are in the drawing. */
  const frameAt = (x: number) => {
    const { from, to, bottom, top } = example;
    if (zoomsAt === undefined) return { from, to, bottom, top };
    const across = (x - zoomsAt) / (start - zoomsAt);
    const up = shows === 'over' ? heightAt(x) / heightAt(start) : 1;
    return {
      from: zoomsAt + (from - zoomsAt) * across,
      to: zoomsAt + (to - zoomsAt) * across,
      bottom: bottom * up,
      top: top * up,
    };
  };

  const resultFormula: Formula = (x) => [result(x), NaN, NaN];
  return { first, second, result: resultFormula, placeAt, frameAt };
}
