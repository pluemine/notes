'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { distanceAt, slopeBetween } from '@/plot/secant';
import { acrossIn, downIn, lineOf, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** A line goes through two places of a curve. As they meet, its slope becomes the slope there. */
export function Secant({
  drawing: { curves, isBothSides },
  formulas,
  names,
}: {
  drawing: DrawingOf<'secant'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const { curve: frame, at, reach, says } = curves[chosen] ?? curves[0];

  const { height, own, path, sides } = useMemo(() => {
    const read = readFormula(frame.formula);
    const [value, slope] = read(at);
    return {
      height: value,
      own: slope,
      path: pathOf(read, frame),
      sides: (isBothSides ? [-1, 1] : [1]).map((side) => {
        const placeAt = (share: number) => {
          const x = at + side * distanceAt(reach, share);
          return { x, y: read(x)[0], slope: slopeBetween(read, at, x) };
        };
        const widest = [0, 1]
          .map((share) => formatMoving(placeAt(share).slope, 2))
          .reduce((a, b) => (a.length >= b.length ? a : b));
        return { side, placeAt, widest };
      }),
    };
  }, [frame, at, reach, isBothSides]);

  const now = sides.map((item) => ({ ...item, ...item.placeAt(way) }));
  const isDone = way >= arrival;
  const step = formatMoving(distanceAt(reach, way), 2);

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
            text={`Step ${step}, slope ${now.map(({ slope }) => formatMoving(slope, 2)).join(' and ')}`}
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
          frame={frame}
          lines={
            <>
              {!isBothSides &&
                now.map(({ side, x, y }) => (
                  <path
                    key={side}
                    className={styles.asymptote}
                    d={lineOf(frame, [
                      [at, height],
                      [x, height],
                      [x, y],
                    ])}
                  />
                ))}
              <path className={styles.first} d={path} />
              {now.map(({ side, slope }) => {
                // With two lines, each one stays on its own side.
                const from = isBothSides && side > 0 ? at : frame.from;
                const to = isBothSides && side < 0 ? at : frame.to;
                return (
                  <line
                    key={side}
                    className={styles.tangent}
                    x1={acrossIn(frame, from)}
                    x2={acrossIn(frame, to)}
                    y1={downIn(frame, height + slope * (from - at))}
                    y2={downIn(frame, height + slope * (to - at))}
                  />
                );
              })}
            </>
          }
        >
          {now.map(({ side, x, y }) => (
            <Dot key={side} frame={frame} x={x} y={y} look="open" />
          ))}
          <Dot frame={frame} x={at} y={height} look="held" />
        </Plot>
      </div>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          { value: step, name: 'Step' },
          ...now.map(({ side, slope, widest }) => ({
            value: formatMoving(slope, 2),
            widest,
            name: !isBothSides ? 'Slope of the line' : side < 0 ? 'Left' : 'Right',
          })),
          {
            value: Number.isFinite(own) ? formatNumber(own) : 'None',
            name: `At x = ${formatNumber(at)}`,
          },
        ]}
      />
    </Scene>
  );
}
