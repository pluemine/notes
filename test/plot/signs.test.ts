import { describe, expect, it } from 'vitest';
import { readFormula } from '@/plot/formula';
import { signsOf, type Order } from '@/plot/signs';

const look = (text: string, order: Order, from: number, to: number) =>
  signsOf(readFormula(text), order, from, to);

describe('signsOf', () => {
  it('finds where a curve turns', () => {
    const { parts, stops } = look('x^3 - 3*x', 1, -2, 2);
    expect(parts.map(({ sign }) => sign)).toEqual([1, -1, 1]);
    expect(stops.map(({ x, cause }) => [x, cause])).toEqual([
      [-1, 'zero'],
      [1, 'zero'],
    ]);
  });

  it('finds a place between two hundredths', () => {
    const [first] = look('x / (x^2 + 3)', 1, 0, 4).stops;
    expect(first?.x).toBeCloseTo(Math.sqrt(3), 6);
  });

  it('keeps a stop where the sign stays the same', () => {
    expect(look('x^3', 1, -1, 1).stops).toEqual([{ x: 0, cause: 'zero', before: 1, after: 1 }]);
    expect(look('x^4', 2, -1, 1).stops).toEqual([{ x: 0, cause: 'zero', before: 1, after: 1 }]);
  });

  it('tells a missing slope from a gap in the curve', () => {
    expect(look('abs(x)', 1, -1, 1).stops).toEqual([
      { x: 0, cause: 'missing', before: -1, after: 1 },
    ]);
    expect(look('4 / (x^2 - 4)', 2, -4, 4).stops.map(({ x, cause }) => [x, cause])).toEqual([
      [-2, 'gap'],
      [2, 'gap'],
    ]);
  });

  it('has no stops when the derivative is zero everywhere', () => {
    expect(look('2*x + 1', 2, -1, 1)).toEqual({
      parts: [{ from: -1, to: 1, sign: 0 }],
      stops: [],
    });
  });
});
