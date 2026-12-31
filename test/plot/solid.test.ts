import { describe, expect, it } from 'vitest';
import { areaBetween, readBetween, readLength, readTurn } from '@/plot/solid';

const frame = { from: -4, to: 4, bottom: -4, top: 4 };
const words = { name: 'Area', math: 'x', says: { way: 'On the way.', end: 'Done.' } };
/** The area under the root of x, up to x = 4 or y = 2. */
const upright = { ...words, ...frame, first: 'sqrt(x)', second: '0', over: [0, 4] } as const;
const lying = {
  ...words,
  ...frame,
  first: '4',
  second: 'x^2',
  isLying: true,
  over: [0, 2],
} as const;
type Turning = Parameters<typeof readTurn>[0];
const volume = (example: Omit<Turning, 'over'> & { over: readonly [number, number] }) =>
  readTurn({ ...example, over: [...example.over] }).volume;

describe('an area between two curves', () => {
  const { gapAt, edgesTo } = readBetween({ first: 'x', second: 'x^3', over: [-1, 1] });

  it('counts every strip as it is, also where the curves change places', () => {
    expect(areaBetween(gapAt, [-1, 0, 1])).toBeCloseTo(0.5, 9);
    expect(areaBetween(gapAt, [-1, 1])).toBeCloseTo(0, 9);
  });

  it('goes along one edge and back along the other', () => {
    const edges = edgesTo();
    expect(edges[0]).toEqual([-1, -1]);
    expect(edges.at(-1)).toEqual([-1, -1]);
    expect(edges[Math.floor(edges.length / 2)]).toEqual([1, 1]);
  });
});

describe('an area that turns', () => {
  it('has the same volume as discs and as shells', () => {
    const level = { axis: { y: 0 }, at: 1 };
    expect(volume({ ...upright, ...level })).toBeCloseTo(8 * Math.PI, 6);
    expect(volume({ ...lying, ...level })).toBeCloseTo(8 * Math.PI, 6);
    const aside = { axis: { x: 0 }, at: 1 };
    expect(volume({ ...upright, ...aside })).toBeCloseTo((128 * Math.PI) / 5, 2);
    expect(volume({ ...lying, ...aside })).toBeCloseTo((128 * Math.PI) / 5, 6);
  });

  it('measures from the line, wherever it is', () => {
    expect(volume({ ...upright, axis: { y: -1 }, at: 1 })).toBeCloseTo((56 * Math.PI) / 3, 2);
    expect(volume({ ...upright, axis: { y: 2 }, at: 1 })).toBeCloseTo((40 * Math.PI) / 3, 2);
  });

  it('comes to the other side after half a turn, and back after a whole one', () => {
    const { turned } = readTurn({ ...upright, over: [0, 4], axis: { y: -1 }, at: 1 });
    const [half, whole] = [turned([1, 1], 180), turned([1, 1], 360)];
    expect(half[0]).toBeCloseTo(1, 9);
    expect(half[1]).toBeCloseTo(-3, 9);
    expect(whole[0]).toBeCloseTo(1, 9);
    expect(whole[1]).toBeCloseTo(1, 9);
  });
});

describe('the length of a curve', () => {
  const { cornersAt, lengthOf, length } = readLength({
    ...words,
    ...frame,
    formula: 'sqrt(abs(4 - x^2))',
    over: [0, 2],
  });

  it('is what the pieces come close to', () => {
    expect(length).toBeCloseTo(Math.PI, 3);
    expect(cornersAt(0)).toEqual({
      corners: [
        [0, 2],
        [2, 0],
      ],
      count: 1,
    });
    expect(cornersAt(1).count).toBe(64);
    expect(lengthOf(cornersAt(1).corners)).toBeCloseTo(Math.PI, 2);
  });
});
