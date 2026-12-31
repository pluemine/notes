import { describe, expect, it } from 'vitest';
import { readFormula } from '@/plot/formula';
import { distanceAt, slopeBetween } from '@/plot/secant';

describe('a line through two places', () => {
  it('has the rise over the run as its slope', () => {
    expect(slopeBetween(readFormula('x^2'), 1, 3)).toBe(4);
    expect(slopeBetween(readFormula('abs(x)'), 0, -2)).toBe(-1);
  });

  it('starts at the whole distance and never arrives', () => {
    expect(distanceAt(2, 0)).toBe(2);
    expect(distanceAt(2, 1)).toBeGreaterThan(0);
    expect(distanceAt(2, 1)).toBeLessThan(0.01);
  });
});
