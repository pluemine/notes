'use client';

import { useRef, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import type { Formula } from '@/plot/formula';
import { powerAreas } from '@/plot/reach';
import { areaOf, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import styles from './drawing.module.css';
import { Choices, Figures, noEnd, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

/** The power where neither of the areas has a size. */
const between = [{ x: 1 }];

const saysFor = (p: number) => {
  if (p === 1) return 'At p = 1 neither piece has a size.';
  return p < 1
    ? 'Below 1 it climbs gently at the wall, but falls too slowly far out.'
    : 'Above 1 it falls fast enough far out, but climbs too fast at the wall.';
};

/** The power is moved, and one of the two areas has a size while the other one has no end. */
export function Powers({
  drawing: { over, start, marks, ...frame },
  formula,
}: {
  drawing: DrawingOf<'powers'>;
  formula: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [from, to] = over;
  const way = { ...frame, from, to };
  const { x, isMine, move } = useJourney(stage, way, between, start);
  const p = nearIn(way, between, x)?.x ?? x;

  const height = (at: number) => at ** -p;
  const read: Formula = (at) => [height(at), NaN, NaN];
  const { near, far } = powerAreas(p);
  const pieces = [
    { size: near, name: 'From 0 to 1', begin: 0, end: 1 },
    { size: far, name: 'From 1 on', begin: 1, end: frame.to },
  ].map(({ size, ...piece }) => ({
    ...piece,
    tone: toneOf(size === undefined ? -1 : 1),
    value: size === undefined ? noEnd : formatMoving(size, 2),
  }));

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Power"
            names={marks.map((mark) => `p = ${formatNumber(mark)}`)}
            chosen={isMine ? marks.indexOf(p) : -1}
            onChoose={(index) => {
              move(marks[index] ?? start);
            }}
          />
          <Slider
            label="p"
            value={p}
            text={`p = ${formatMoving(p, 2)}. ${pieces.map(({ name, value }) => `${name}: ${value}`).join('. ')}`}
            from={from}
            to={to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formula}</div>
      <div ref={stage}>
        <Plot
          frame={frame}
          lines={
            <>
              {pieces.map(({ name, begin, end, tone }) => (
                <polygon
                  key={name}
                  className={styles.area}
                  points={areaOf(height, frame, begin, end)}
                  {...tone}
                />
              ))}
              <Guide frame={frame} x={1} y={1} foot={0} />
              <path className={styles.second} d={pathOf(read, frame)} />
            </>
          }
        >
          <Dot frame={frame} x={1} y={1} />
        </Plot>
      </div>
      <Now text={saysFor(p)} sign={p === 1 ? 0 : 1} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(p, 2), name: 'p' },
          ...pieces.map(({ name, value }) => ({ value, widest: noEnd, name })),
        ]}
      />
    </Scene>
  );
}
