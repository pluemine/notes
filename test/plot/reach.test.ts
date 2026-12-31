import { describe, expect, it } from 'vitest';
import { powerAreas, readSide } from '@/plot/reach';

describe('an area without an end', () => {
  it('goes out to the side of the frame, and is looked up far beyond it', () => {
    const { last, placeAt, beyond } = readSide({ start: 1, end: 9, area: '1 - 1/x' });
    expect(last).toBe(9);
    expect(placeAt(0.5)).toBe(5);
    expect(beyond.x).toBe(1000);
    expect(beyond.area).toBeCloseTo(0.999, 9);
  });

  it('goes the other way when its end is at the left', () => {
    expect(readSide({ start: 0, end: -9, area: '-atan(x)' }).beyond.x).toBe(-1000);
  });

  it('never touches a wall', () => {
    const { last, beyond } = readSide({ start: 1, end: 0, isWall: true, area: '-ln(x)' });
    expect(last).toBeGreaterThan(0);
    expect(beyond.x).toBeGreaterThan(0);
    expect(beyond.x).toBeLessThan(last);
  });
});

describe('the areas under a power', () => {
  it('has a size on one side only, and on neither at 1', () => {
    expect(powerAreas(0.5)).toEqual({ near: 2, far: undefined });
    expect(powerAreas(3)).toEqual({ near: undefined, far: 0.5 });
    expect(powerAreas(1)).toEqual({ near: undefined, far: undefined });
  });
});
