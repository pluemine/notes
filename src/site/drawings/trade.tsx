'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readTrade, spread } from '@/plot/area';
import { acrossIn, cornersOf, downIn } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

const detail = 60;

/** A rectangle of the sides u and v grows. The curve cuts it in two: what is asked and the rest. */
export function Trade({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'trade'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { start, end, says } = example;
  const { pointAt, areasAt } = useMemo(() => readTrade(example), [example]);

  const x = start + (end - start) * way;
  const curve = spread(start, x, detail).map(pointAt);
  const whole = spread(start, end, detail).map(pointAt);
  const [firstV, firstU] = pointAt(start);
  const [v, u] = pointAt(x);
  const { wanted, rest } = areasAt(x);
  const write = (value: number) => formatMoving(value, 2);
  const lineOf = (points: typeof curve) =>
    `M${points
      .map(([a, b]) => `${acrossIn(example, a).toFixed(2)} ${downIn(example, b).toFixed(2)}`)
      .join('L')}`;

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Integral"
            names={names}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider
            label="x"
            value={way}
            text={`Wanted ${write(wanted)} is ${write(u * v)} less ${write(rest)}`}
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
              <polygon
                className={styles.rest}
                points={cornersOf(example, [[0, firstU], ...curve, [0, u]])}
              />
              <polygon
                className={styles.area}
                points={cornersOf(example, [[firstV, 0], ...curve, [v, 0]])}
              />
              <path className={styles.faint} d={lineOf(whole)} />
              <path
                className={styles.tangent}
                d={lineOf([
                  [0, u],
                  [v, u],
                  [v, 0],
                ])}
              />
              <path className={styles.first} d={lineOf(curve)} />
            </>
          }
        >
          <Dot frame={example} x={0} y={u} look="open" name={`u = ${write(u)}`} />
          <Dot frame={example} x={v} y={0} look="open" name={`v = ${write(v)}`} isBelow />
          <Dot frame={example} x={v} y={u} look="held" />
        </Plot>
      </div>
      <Now
        text={way < arrival ? says.way : says.end}
        sign={way < arrival ? 0 : 1}
        isLive={isMine}
      />
      <Figures
        items={[
          { value: write(u * v), name: 'Rectangle uv' },
          { value: write(rest), name: 'Left over', line: 'rest' },
          { value: write(wanted), name: 'Wanted', line: 'first' },
        ]}
      />
    </Scene>
  );
}
