'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { spread } from '@/plot/area';
import { readTurn } from '@/plot/solid';
import { cornersOf, lineOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Guide, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** The area is left behind at each of these angles, so the solid seems to fill. */
const sheets = spread(0, 360, 36).slice(0, -1);

/** A flat area turns about a line. One strip is followed, to see what it draws. */
export function Turn({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'turn'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { says } = example;

  const { left, turned, edges, strip, sizes, volume, corners, ringOf, sweepOf, ...solid } =
    useMemo(() => {
      const read = readTurn(example);
      return {
        ...read,
        left: sheets.map((angle) =>
          cornersOf(
            example,
            read.edges.map((place) => read.turned(place, angle)),
          ),
        ),
      };
    }, [example]);

  const angle = 360 * way;
  const [one, other] = sizes;
  const now = edges.map((place) => turned(place, angle));
  const total = volume * way;
  const sizeNames = solid.isAcross ? ['Outer radius', 'Inner radius'] : ['Radius', 'Height'];
  const isFull = solid.isAcross && other < 1e-9;

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Area"
            names={names}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider
            label="Turn"
            value={way}
            text={`${Math.round(angle)}°, volume ${formatMoving(total, 2)}`}
            from={0}
            to={1}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div
        ref={stage}
        className={styles.toScale}
        style={{ '--ratio': (example.to - example.from) / (example.top - example.bottom) }}
      >
        <Plot
          frame={example}
          lines={
            <>
              {left.map(
                (points, index) =>
                  (sheets[index] ?? 0) <= angle && (
                    <polygon key={index} className={styles.sheet} points={points} />
                  ),
              )}
              {solid.isLevel ? (
                <Guide frame={example} y={solid.line} />
              ) : (
                <Guide frame={example} x={solid.line} />
              )}
              {corners.map((place, index) => (
                <path
                  key={index}
                  className={styles.faint}
                  d={lineOf(example, ringOf(place, 0, angle))}
                />
              ))}
              <path className={styles.faint} d={`${lineOf(example, edges)}Z`} />
              {sweepOf(angle).map((places, index) => (
                <polygon key={index} className={styles.swept} points={cornersOf(example, places)} />
              ))}
              {strip.map((place, index) => (
                <path
                  key={index}
                  className={styles.tangent}
                  d={lineOf(example, ringOf(place, 0, angle))}
                />
              ))}
              <polygon className={styles.area} points={cornersOf(example, now)} />
              <path className={styles.first} d={`${lineOf(example, now)}Z`} />
              <path
                className={styles.second}
                d={lineOf(
                  example,
                  strip.map((place) => turned(place, angle)),
                )}
              />
            </>
          }
        />
      </div>
      <Now
        text={way < arrival ? says.way : says.end}
        sign={way < arrival ? 0 : 1}
        isLive={isMine}
      />
      <Figures
        items={[
          { value: formatMoving(one, 2), name: isFull ? 'Radius' : sizeNames[0] },
          ...(isFull ? [] : [{ value: formatMoving(other, 2), name: sizeNames[1] }]),
          { value: formatMoving(total, 2), widest: formatMoving(volume, 2), name: 'Volume' },
        ]}
      />
    </Scene>
  );
}
