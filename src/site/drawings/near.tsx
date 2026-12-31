'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { distanceAt } from '@/plot/secant';
import { downIn, isInside, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Guide, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** Two points come closer to a place from both sides. They do or do not meet at one height. */
export function Near({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'near'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { at, value, limit, says } = example;

  const sides = useMemo(
    () =>
      ([-1, 1] as const).map((side) => {
        const read = readFormula(side < 0 ? example.left : example.right);
        const ends = side < 0 ? [example.from, example.at] : [example.at, example.to];
        const heightAt = (share: number) => {
          const x = example.at + side * distanceAt(example.reach, share);
          return { x, y: read(x)[0] };
        };
        return {
          side,
          heightAt,
          /** The height that this side comes to, when it has one. */
          end: read(example.at)[0],
          path: pathOf(read, example, ends[0], ends[1]),
          widest: [0, 1]
            .map((share) => formatMoving(heightAt(share).y, 2))
            .reduce((a, b) => (a.length >= b.length ? a : b)),
        };
      }),
    [example],
  );

  const now = sides.map((item) => ({ ...item, ...item.heightAt(way) }));
  const isDone = way >= arrival;
  const height = (y: number) => formatMoving(y, 2);

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Curve"
            names={names}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider
            label="Closer"
            value={way}
            text={now
              .map(({ side, y }) => `From the ${side < 0 ? 'left' : 'right'} ${height(y)}`)
              .join(', ')}
            from={0}
            to={1}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage}>
        <Plot
          frame={example}
          lines={
            <>
              <Guide frame={example} x={at} />
              {limit !== undefined && (
                <line
                  className={styles.asymptote}
                  x1={0}
                  x2={100}
                  y1={downIn(example, limit)}
                  y2={downIn(example, limit)}
                />
              )}
              {sides.map(({ side, path }) => (
                <path key={side} className={side < 0 ? styles.first : styles.second} d={path} />
              ))}
            </>
          }
        >
          {sides.map(
            ({ side, end }) =>
              end !== value &&
              isInside(example, end) && (
                <Dot key={side} frame={example} x={at} y={end} look="open" />
              ),
          )}
          {value !== undefined && <Dot frame={example} x={at} y={value} />}
          {now.map(
            ({ side, x, y }) =>
              isInside(example, y) && (
                <Dot key={side} frame={example} x={x} y={y} look="held" sign={side < 0 ? 1 : 0} />
              ),
          )}
        </Plot>
      </div>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          ...now.map(({ side, y, widest }) => ({
            value: height(y),
            widest,
            name: side < 0 ? 'Left' : 'Right',
            line: side < 0 ? ('first' as const) : ('second' as const),
          })),
          {
            value: limit === undefined ? 'None' : formatNumber(limit),
            name: 'Limit',
          },
          {
            value: value === undefined ? 'None' : formatNumber(value),
            name: `At x = ${formatNumber(at)}`,
          },
        ]}
      />
    </Scene>
  );
}
