'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { readSide } from '@/plot/reach';
import { acrossIn, areaOf, downIn, isInside, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, noEnd, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** An area grows without end or up along a wall, and its total does or does not come to a number. */
export function Reach({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'reach'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { says } = example;

  const { height, path, sides } = useMemo(() => {
    const read = readFormula(example.formula);
    return {
      height: (x: number) => read(x)[0],
      path: pathOf(read, example),
      sides: example.sides.map((side) => {
        const { last, areaAt, ...rest } = readSide(side);
        const from = Math.min(side.start, last);
        const to = Math.max(side.start, last);
        return {
          ...side,
          ...rest,
          areaAt,
          sign: areaAt(last) < 0 ? (-1 as const) : (1 as const),
          widest: formatMoving(areaAt(last), 2),
          path: pathOf(readFormula(side.area), example, from, to),
        };
      }),
    };
  }, [example]);

  const now = sides.map((side) => {
    const x = side.placeAt(way);
    return { ...side, x, y: height(x), area: side.areaAt(x) };
  });
  const write = (value: number) => formatMoving(value, 2);
  const whole = sides.every(({ total }) => total !== undefined)
    ? formatNumber(sides.reduce((sum, { total = 0 }) => sum + total, 0))
    : noEnd;
  const isDone = way >= arrival;
  const [first] = now;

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
            label="Further"
            value={way}
            text={now.map(({ x, area }) => `x = ${write(x)}, area ${write(area)}`).join('. ')}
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
              {now.map(({ start, end, x, sign }) => (
                <polygon
                  key={`${start} ${end}`}
                  className={styles.area}
                  points={areaOf(height, example, Math.min(start, x), Math.max(start, x))}
                  {...toneOf(sign)}
                />
              ))}
              {now.map(({ start, end, isWall, total }) => (
                <g key={`${start} ${end}`} className={styles.asymptote}>
                  {isWall && (
                    <line x1={acrossIn(example, end)} x2={acrossIn(example, end)} y1={0} y2={100} />
                  )}
                  {total !== undefined && (
                    <line
                      x1={acrossIn(example, start)}
                      x2={acrossIn(example, end)}
                      y1={downIn(example, total)}
                      y2={downIn(example, total)}
                    />
                  )}
                </g>
              ))}
              {now.map(({ start, end, x, y, area }) => (
                <Guide
                  key={`${start} ${end}`}
                  frame={example}
                  x={x}
                  y={Math.max(y, area, 0)}
                  foot={Math.min(y, area, 0)}
                />
              ))}
              {now.map(({ start, end, path: total }) => (
                <path key={`${start} ${end}`} className={styles.second} d={total} />
              ))}
              <path className={styles.first} d={path} />
            </>
          }
        >
          {now.map(
            ({ start, end, x, y }) =>
              isInside(example, y) && (
                <Dot key={`${start} ${end}`} frame={example} x={x} y={y} sign={1} />
              ),
          )}
          {now.map(
            ({ start, end, x, area }) =>
              isInside(example, area) && (
                <Dot key={`${start} ${end}`} frame={example} x={x} y={area} look="held" />
              ),
          )}
        </Plot>
      </div>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          ...(first && now.length === 1
            ? [
                {
                  value: write(first.area),
                  widest: first.widest,
                  name: 'Area so far',
                  line: 'second' as const,
                },
                {
                  value: formatNumber(first.beyond.area, 3),
                  name: `At t = ${formatNumber(first.beyond.x, 6)}`,
                },
              ]
            : now.map(({ area, widest }, index) => ({
                value: write(area),
                widest,
                name: index === 0 ? 'Left' : 'Right',
                line: 'second' as const,
              }))),
          { value: whole, name: 'All of it', line: undefined },
        ]}
      />
    </Scene>
  );
}
