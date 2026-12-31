import { describe, expect, it } from 'vitest';
import { readFormula } from '@/plot/formula';

const near = (actual: readonly number[], expected: number[]) => {
  expected.forEach((value, index) => {
    expect(actual[index]).toBeCloseTo(value, 9);
  });
};

describe('readFormula', () => {
  it('works out a value, a slope and a bend', () => {
    near(readFormula('x^3 - 3*x')(2), [2, 9, 12]);
    near(readFormula('-x^2')(3), [-9, -6, -2]);
    near(readFormula('2 * (x + 1) / x')(2), [3, -0.5, 0.5]);
  });

  it('knows the functions', () => {
    near(readFormula('exp(2*x)')(0), [1, 2, 4]);
    near(readFormula('ln(x)')(2), [Math.log(2), 0.5, -0.25]);
    near(readFormula('sin(x) + cos(x)')(0), [1, 1, -1]);
    near(readFormula('sqrt(x)')(4), [2, 0.25, -1 / 32]);
    near(readFormula('cbrt(x)')(-8), [-2, 1 / 12, 1 / 144]);
    near(readFormula('abs(x - 1)')(-1), [2, -1, 0]);
  });

  it('agrees with a slope measured over a tiny step', () => {
    const step = 1e-5;
    for (const text of [
      'x / (x^2 + 1)',
      'sqrt(x) * exp(-x)',
      'cbrt(x)^2 * (5 - x)',
      'atan(3 / x)',
    ]) {
      const formula = readFormula(text);
      for (const x of [0.4, 1.3, 2.7]) {
        const [[low, lowSlope], [high, highSlope]] = [formula(x - step), formula(x + step)];
        expect(formula(x)[1]).toBeCloseTo((high - low) / (2 * step), 5);
        expect(formula(x)[2]).toBeCloseTo((highSlope - lowSlope) / (2 * step), 5);
      }
    }
  });

  it('has no finite slope at a corner or an upright tangent', () => {
    expect(readFormula('abs(x)')(0)[1]).toBeNaN();
    expect(Number.isFinite(readFormula('cbrt(x)')(0)[1])).toBe(false);
  });

  it.each(['', '2x', 'x +', '(x', 'tan(x)', 'x ^ x', 'y', 'valueOf(x)'])('refuses "%s"', (text) => {
    expect(() => readFormula(text)).toThrow(/Cannot read/);
  });
});
