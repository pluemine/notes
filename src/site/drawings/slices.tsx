'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { areaUnder } from '@/plot/area';
import { readFigure } from '@/plot/figure';
import { readFormula } from '@/plot/formula';
import { areaOf, pathOf } from '../plot/frame';
import { formatMoving, withUnit } from '../plot/numbers';
import { Dot, Guide } from '../plot/plot';
import { Beside } from './beside';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useJourney } from './use-journey';

/** A solid is collected slice by slice, as the area under the curve of its slices. */
export function Slices({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'slices'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const example = curves[chosen] ?? curves[0];
  const { curve: frame, over, across, unit, figure, says } = example;
  const [from, to] = over;

  const { slice, volumeTo, draw, path } = useMemo(() => {
    const read = readFormula(example.curve.formula);
    const height = (x: number) => read(x)[0];
    const [start, end] = example.over;
    return {
      slice: height,
      volumeTo: (x: number) => areaUnder(height, start, x),
      draw: readFigure(example.figure),
      path: pathOf(read, example.curve, start, end),
    };
  }, [example]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, [], from, 'again');
  const at = Math.min(to, Math.max(from, x));
  const [now, volume, whole] = [slice(at), volumeTo(at), volumeTo(to)];
  const isDone = at - from >= (to - from) * arrival;
  const write = (value: number, power = '') => withUnit(formatMoving(value, 1), `${unit}${power}`);

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Solid"
            names={curves.map(({ name }) => name)}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart(curves[index]?.over[0] ?? 0);
            }}
          />
          <Slider
            label="x"
            value={at}
            text={`${write(at)}, slice ${write(now, '²')}, volume ${write(volume, '³')}`}
            from={from}
            to={to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <Beside
        stage={stage}
        shape={{ figure, drawn: draw(at) }}
        up="Slice"
        across={across}
        frame={frame}
        {...drag}
        lines={
          <>
            <polygon className={styles.area} points={areaOf(slice, frame, from, at)} />
            <Guide frame={frame} x={at} y={now} foot={0} />
            <path className={styles.first} d={path} />
          </>
        }
      >
        <Dot frame={frame} x={at} y={now} look="held" />
      </Beside>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(at, 1), name: `${across}, ${unit}` },
          {
            value: formatMoving(now, 1),
            widest: formatMoving(frame.top, 1),
            name: `Slice, ${unit}²`,
          },
          {
            value: formatMoving(volume, 1),
            widest: formatMoving(whole, 1),
            name: `Volume, ${unit}³`,
          },
        ]}
      />
    </Scene>
  );
}
