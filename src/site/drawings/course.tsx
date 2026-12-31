'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { spread } from '@/plot/area';
import type { DrawingOf } from '@/content/chapter';
import { readFigure } from '@/plot/figure';
import { readFormula } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { Figure } from '../plot/figure';
import { areaOf, pathOf, tangentOf } from '../plot/frame';
import { decimalsUpTo, formatMoving, withUnit } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import styles from './course.module.css';
import drawingStyles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

type Example = DrawingOf<'course'>['curves'][number];

/** A figure this many times as wide as it is high stands above its graphs, not beside them. */
const wide = 2;
/** One decimal less than a graph is read with, since three numbers change at once. */
const decimalsFor = (largest: number) => Math.max(0, decimalsUpTo(largest) - 1);

/** Everything about an example that stays the same while the time runs. */
function read({ time, figure, rows, shows, moments }: Example) {
  const width = { from: 0, to: time.to };
  return {
    width,
    draw: readFigure(figure),
    isWide: (figure.to - figure.from) / (figure.top - figure.bottom) >= wide,
    stops: moments.map(({ at, says }) => ({ x: at, says })),
    rows: rows.map(({ name, unit, formula, bottom, top, line }, index) => {
      const size = readFormula(formula);
      const frame = { ...width, bottom, top };
      const heights = spread(0, time.to, 60).map((x) => size(x)[0]);
      const decimals = decimalsFor(Math.max(...heights.map(Math.abs)));
      const write = (x: number) => withUnit(formatMoving(size(x)[0], decimals), unit);
      return {
        name,
        unit,
        line,
        size,
        frame,
        write,
        widest: spread(0, time.to, 60)
          .map(write)
          .reduce((a, b) => (a.length >= b.length ? a : b)),
        path: pathOf(size, frame),
        hasTangent: shows === 'slope' && index < rows.length - 1,
        areas: shows === 'area' && index > 0 ? signsOf(size, 0, 0, time.to).parts : [],
      };
    }),
  };
}

/** A thing moves while its place, speed and acceleration are drawn over the same time. */
export function Course({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'course'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const example = curves[chosen] ?? curves[0];
  const stage = useRef<HTMLDivElement>(null);
  const { width, draw, isWide, stops, rows } = useMemo(() => read(example), [example]);
  const { x, isMine, move, restart, drag } = useJourney(
    stage,
    { ...width, bottom: 0, top: 1 },
    stops,
    0,
    'clock',
  );
  const stop = nearIn({ ...width, bottom: 0, top: 1 }, stops, x);
  // The drawing rests on a moment while the visitor passes it, so it agrees with the words.
  const at = isMine ? (stop?.x ?? x) : x;
  const said =
    stop?.x === at
      ? stop.says
      : (example.says.find(({ until }) => until === undefined || at <= until)?.text ?? '');
  const now = withUnit(formatMoving(at, 1), example.time.unit);

  return (
    <Scene
      actions={
        <>
          {curves.length > 1 && (
            <Choices
              label="Example"
              names={names}
              chosen={chosen}
              onChoose={(index) => {
                setChosen(index);
                restart(0);
              }}
            />
          )}
          <Slider
            label={example.time.name}
            value={x}
            text={`${now}. ${rows.map(({ name, write }) => `${name} ${write(at)}`).join(', ')}. ${said}`}
            from={0}
            to={width.to}
            onChange={move}
          />
        </>
      }
    >
      <div className={drawingStyles.formula}>{formulas[chosen]}</div>
      <div ref={stage} className={styles.stage}>
        <div className={styles.both} data-wide={isWide}>
          <Figure figure={example.figure} drawn={draw(at)} />
          <div className={styles.rows} data-count={rows.length}>
            {rows.map(({ name, unit, line, size, frame, path, hasTangent, areas }, index) => {
              const tangent = hasTangent && tangentOf(size, frame, at);
              return (
                <div key={index}>
                  <span>
                    {name}, {unit}
                  </span>
                  <Plot
                    frame={frame}
                    className={`${styles.plot} ${drawingStyles.canDrag}`}
                    {...drag}
                    lines={
                      <>
                        {areas
                          .filter(({ from }) => from < at)
                          .map(({ from, to, sign }) => (
                            <polygon
                              key={from}
                              className={drawingStyles.area}
                              points={areaOf((t) => size(t)[0], frame, from, Math.min(to, at))}
                              {...toneOf(sign)}
                            />
                          ))}
                        <Guide frame={frame} x={at} />
                        <path className={drawingStyles[line]} d={path} />
                        {tangent && <line className={drawingStyles.tangent} {...tangent} />}
                      </>
                    }
                  >
                    <Dot frame={frame} x={at} y={size(at)[0]} />
                  </Plot>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Now text={said} isLive={isMine} />
      <div className={styles.numbers}>
        <Figures
          items={[
            {
              value: now,
              widest: withUnit(formatMoving(width.to, 1), example.time.unit),
              name: example.time.name,
            },
            ...rows.map(({ name, line, write, widest }) => ({
              value: write(at),
              widest,
              name,
              line,
            })),
          ]}
        />
      </div>
    </Scene>
  );
}
