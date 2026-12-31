import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { Curve } from '@/content/chapter';
import { practicesOf } from '@/content/find';
import { readContent } from '@/content/read';
import { areaUnder, readSplit, readSwap, readTrade, spread } from '@/plot/area';
import { readFigure } from '@/plot/figure';
import { readFormula } from '@/plot/formula';
import { readLimit } from '@/plot/limit';
import { readSide } from '@/plot/reach';
import { distanceAt, slopeBetween } from '@/plot/secant';
import { readBetween, readLength, readTurn, type Point } from '@/plot/solid';

/** What a computed height may miss a round number by. */
const rounding = 1e-9;

const chapters = readContent('content').subjects.flatMap(({ chapters: all }) => all);

const expectInside = ({ formula, from, to, bottom, top }: Curve, x: number) => {
  const [y] = readFormula(formula)(x);
  expect(x).toBeGreaterThanOrEqual(from);
  expect(x).toBeLessThanOrEqual(to);
  expect(y).toBeGreaterThanOrEqual(bottom);
  expect(y).toBeLessThanOrEqual(top);
};

const expectAllInside = (frame: Omit<Curve, 'formula' | 'math'>, places: readonly Point[]) => {
  for (const [x, y] of places) {
    expect(x).toBeGreaterThanOrEqual(frame.from);
    expect(x).toBeLessThanOrEqual(frame.to);
    expect(y).toBeGreaterThanOrEqual(frame.bottom);
    expect(y).toBeLessThanOrEqual(frame.top);
  }
};

describe.each(chapters)('$name', (chapter) => {
  const { parts } = chapter;
  const questions = practicesOf(chapter).flatMap((item) => item.questions);

  it('starts every drawing inside its frame', () => {
    for (const { drawing } of parts) {
      if (drawing.kind === 'trace' || drawing.kind === 'approach' || drawing.kind === 'choice') {
        for (const { curve, start } of drawing.curves) expectInside(curve, start);
      } else if (drawing.kind === 'motion') {
        for (const { curve, moment } of drawing.curves) {
          for (const x of [curve.from, moment.at, curve.to]) expectInside(curve, x);
        }
      } else if (drawing.kind === 'range') {
        for (const x of drawing.start) expectInside(drawing.curve, x);
      } else if (drawing.kind === 'sketch') {
        for (const { curve, crossings } of drawing.curves) {
          for (const x of crossings) expectInside(curve, x);
        }
      }
    }
  });

  it('comes to the heights and slopes that it says', () => {
    for (const { drawing } of parts) {
      if (drawing.kind === 'near') {
        for (const { left, right, at, reach, limit, math } of drawing.curves) {
          const near = distanceAt(reach, 1);
          const heights = [readFormula(left)(at - near)[0], readFormula(right)(at + near)[0]];
          const isShared =
            limit !== undefined && heights.every((height) => Math.abs(height - limit) < 0.01);
          expect(isShared, math).toBe(limit !== undefined);
        }
      } else if (drawing.kind === 'secant') {
        for (const { curve, at, reach } of drawing.curves) {
          const read = readFormula(curve.formula);
          const [height, slope] = read(at);
          expect(Number.isFinite(height)).toBe(true);
          expect(Number.isFinite(slope), curve.math).toBe(drawing.isBothSides !== true);
          for (const side of drawing.isBothSides ? [-1, 1] : [1]) {
            expectInside(curve, at + side * reach);
            const near = slopeBetween(read, at, at + side * distanceAt(reach, 1));
            if (Number.isFinite(slope)) expect(near).toBeCloseTo(slope, 1);
          }
        }
      } else if (drawing.kind === 'slopes') {
        for (const { curve, start } of drawing.curves) {
          for (const x of spread(start, curve.to, 40)) {
            const [height, slope] = readFormula(curve.formula)(x);
            for (const y of [height, slope]) {
              expect(y, curve.math).toBeGreaterThanOrEqual(curve.bottom);
              expect(y, curve.math).toBeLessThanOrEqual(curve.top);
            }
          }
        }
      }
    }
  });

  it('comes as close to a limit as it says', () => {
    for (const { drawing } of parts) {
      if (drawing.kind !== 'limit') continue;
      for (const example of drawing.curves) {
        const { result, placeAt, frameAt } = readLimit(drawing.shows, example);
        const [far, near] = [0, 1].map((way) => result(placeAt(way))[0]) as [number, number];
        if (example.limit === undefined) expect(Math.abs(near)).toBeGreaterThan(3 * Math.abs(far));
        else expect(Math.abs(near - example.limit), example.math).toBeLessThan(0.1);
        for (const way of [0, 0.5, 1]) {
          const x = placeAt(way);
          const frame = frameAt(x);
          expect(x).toBeGreaterThanOrEqual(frame.from);
          expect(x).toBeLessThanOrEqual(frame.to);
        }
      }
    }
  });

  it('measures every area right', () => {
    for (const { drawing } of parts) {
      if (drawing.kind === 'area') {
        for (const { curve, area, start } of drawing.curves) {
          const [height, total] = [readFormula(curve.formula), readFormula(area)];
          for (const x of spread(start, curve.to, 4)) {
            expect(total(x)[0], area).toBeCloseTo(
              areaUnder((at) => height(at)[0], start, x),
              6,
            );
          }
        }
      } else if (drawing.kind === 'swap') {
        for (const example of drawing.curves) {
          const { area, across, pointAt } = readSwap(example);
          const after = readFormula(example.after);
          const [from, to] = [across(example.start, 1), across(example.end, 1)];
          expect(
            areaUnder((u) => after(u)[0], from, to),
            example.math,
          ).toBeCloseTo(area, 6);
          for (const x of spread(example.start, example.end, 10).slice(1, -1)) {
            for (const way of [0, 0.5, 0.999]) {
              const [place, height] = pointAt(x, way);
              expect(place).toBeGreaterThanOrEqual(example.from);
              expect(place).toBeLessThanOrEqual(example.to);
              expect(height).toBeLessThanOrEqual(example.top);
            }
            expect(pointAt(x, 0.99999)[1]).toBeCloseTo(pointAt(x, 1)[1], 2);
          }
        }
      } else if (drawing.kind === 'trade') {
        for (const example of drawing.curves) {
          const { pointAt, areasAt } = readTrade(example);
          const [v, u] = pointAt(example.end);
          const { wanted, rest } = areasAt(example.end);
          expect(wanted + rest, example.math).toBeCloseTo(u * v, 6);
        }
      } else if (drawing.kind === 'split') {
        for (const example of drawing.curves) {
          const whole = readFormula(example.whole);
          const { sumAt } = readSplit(example);
          for (const x of spread(...example.over, 7)) {
            expect(sumAt(x, 1), example.math).toBeCloseTo(whole(x)[0], 9);
          }
        }
      }
    }
  });

  it('follows every endless area to what it comes to', () => {
    for (const { drawing } of parts) {
      if (drawing.kind === 'reach') {
        for (const { formula, sides, math } of drawing.curves) {
          const height = readFormula(formula);
          for (const side of sides) {
            const { placeAt, areaAt, beyond } = readSide(side);
            expect(areaAt(side.start), math).toBeCloseTo(0, 6);
            for (const x of [0.3, 0.6, 0.9].map(placeAt)) {
              const [from, to] = [Math.min(side.start, x), Math.max(side.start, x)];
              expect(areaAt(x), math).toBeCloseTo(
                areaUnder((at) => height(at)[0], from, to),
                4,
              );
            }
            if (side.total === undefined) expect(Math.abs(beyond.area)).toBeGreaterThan(5);
            else expect(Math.abs(beyond.area - side.total), math).toBeLessThan(0.07);
          }
        }
      } else if (drawing.kind === 'compare') {
        for (const { asked, known, start, to, total } of drawing.curves) {
          const [one, other] = [readFormula(asked), readFormula(known)];
          for (const x of spread(start, to, 60)) {
            const [lower, upper] = total === undefined ? [other, one] : [one, other];
            expect(lower(x)[0]).toBeGreaterThanOrEqual(0);
            expect(upper(x)[0]).toBeGreaterThanOrEqual(lower(x)[0]);
          }
        }
      }
    }
  });

  it('keeps every area and solid inside its frame', () => {
    for (const { drawing } of parts) {
      if (drawing.kind === 'between') {
        for (const example of drawing.curves) {
          expectAllInside(example, readBetween(example).edgesTo());
        }
      } else if (drawing.kind === 'turn') {
        for (const example of drawing.curves) {
          const { edges, turned } = readTurn(example);
          expect(example.at).toBeGreaterThan(example.over[0]);
          expect(example.at).toBeLessThan(example.over[1]);
          for (const angle of spread(0, 360, 24)) {
            expectAllInside(
              example,
              edges.map((place) => turned(place, angle)),
            );
          }
        }
      } else if (drawing.kind === 'slices') {
        for (const { curve, over } of drawing.curves) {
          const slice = readFormula(curve.formula);
          expectAllInside(
            curve,
            spread(...over, 40).map((x) => [x, slice(x)[0]]),
          );
        }
      } else if (drawing.kind === 'length') {
        for (const example of drawing.curves) {
          const { cornersAt, lengthOf, length } = readLength(example);
          const sums = spread(0, 1, 30).map((way) => {
            const { corners } = cornersAt(way);
            expectAllInside(example, corners);
            return lengthOf(corners);
          });
          expect([...sums].sort((one, other) => one - other)).toEqual(sums);
          expect(Math.abs((sums.at(-1) ?? 0) - length)).toBeLessThan(0.01);
        }
      }
    }
  });

  it('keeps every shape inside its frame', () => {
    const shapes = [
      ...parts.flatMap(({ drawing }) =>
        drawing.kind === 'choice' || drawing.kind === 'motion'
          ? drawing.curves.map(({ figure, curve: { from, to } }) => ({ figure, from, to }))
          : drawing.kind === 'slices'
            ? drawing.curves.map(({ figure, over: [from, to] }) => ({ figure, from, to }))
            : drawing.kind === 'shape'
              ? drawing.curves
              : drawing.kind === 'course'
                ? drawing.curves.map(({ figure, time: { to } }) => ({ figure, from: 0, to }))
                : [],
      ),
      ...questions.flatMap(({ picture }) =>
        picture ? [{ figure: picture.figure, from: picture.x, to: picture.x }] : [],
      ),
    ];
    for (const { figure, from, to } of shapes) {
      const draw = readFigure(figure);
      for (let share = 0; share <= 1; share += 0.05) {
        const { strokes, labels } = draw(from + (to - from) * share);
        for (const [x, y] of [
          ...strokes.flatMap(({ points }) => points),
          ...labels.map(({ at }) => at),
        ]) {
          expect(x).toBeGreaterThanOrEqual(figure.from);
          expect(x).toBeLessThanOrEqual(figure.to);
          expect(y).toBeGreaterThanOrEqual(figure.bottom);
          expect(y).toBeLessThanOrEqual(figure.top);
        }
      }
    }
  });

  it('moves every course as its graphs say', () => {
    for (const { drawing } of parts) {
      if (drawing.kind !== 'course') continue;
      for (const { rows, time, shows, moments, name } of drawing.curves) {
        const sizes = rows.map(({ formula }) => readFormula(formula));
        for (const x of spread(0, time.to, 40)) {
          rows.forEach(({ bottom, top }, index) => {
            const [height, slope] = sizes[index]?.(x) ?? [];
            expect(height, name).toBeGreaterThan(bottom - rounding);
            expect(height, name).toBeLessThan(top + rounding);
            const next = sizes[index + 1]?.(x)[0];
            if (shows && next !== undefined) expect(slope, name).toBeCloseTo(next, 6);
          });
        }
        for (const { at } of moments) {
          expect(at).toBeGreaterThan(0);
          expect(at).toBeLessThanOrEqual(time.to);
        }
      }
    }
  });

  it('marks places on the graphs of the questions', () => {
    for (const { graph } of questions) {
      for (const x of graph?.marks ?? []) if (graph) expectInside(graph.curve, x);
    }
  });

  it('closes every formula and writes it in a way that can be set', () => {
    const strings = JSON.stringify([parts, practicesOf(chapter)], (key, value: unknown) =>
      key === 'math' ? undefined : value,
    );
    const pieces = (JSON.parse(`[${strings}]`) as unknown[]).flatMap(function texts(
      value: unknown,
    ): string[] {
      if (typeof value === 'string') return [value];
      return typeof value === 'object' && value !== null ? Object.values(value).flatMap(texts) : [];
    });
    for (const piece of pieces) {
      const split = piece.split('$');
      expect(split.length % 2, piece).toBe(1);
      split.forEach((math, index) => {
        if (index % 2 === 1) expect(() => katex.renderToString(math)).not.toThrow();
      });
    }
  });
});
