import { describe, expect, it } from 'vitest';
import { decimalsUpTo, formatMoving, formatNumber, withUnit } from '@/site/plot/numbers';

describe('numbers', () => {
  it('writes a number that stays still as short as it can be', () => {
    expect([5, 2.5, -1.255, -0.001].map((value) => formatNumber(value))).toEqual([
      '5',
      '2.5',
      '−1.25',
      '0',
    ]);
  });

  it('keeps the decimals of a number that moves', () => {
    expect([4.96, 5, -0.04, 6063].map((value) => formatMoving(value, 1))).toEqual([
      '5.0',
      '5.0',
      '0.0',
      '6,063.0',
    ]);
  });

  it('writes large numbers with fewer decimals', () => {
    expect([0.2, 28, 480, 28000].map(decimalsUpTo)).toEqual([3, 2, 1, 0]);
  });

  it('puts a space before a unit, but not before a degree', () => {
    expect([withUnit('5', 'm'), withUnit('90', '°'), withUnit('5')]).toEqual(['5 m', '90°', '5']);
  });
});
