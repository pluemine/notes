'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { areaOf, pathOf, tangentOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

const says = {
  [-1]: 'Below zero a strip counts as minus, so the total goes down.',
  0: 'The height is zero, so for a moment the total stands still.',
  1: 'Each new strip adds its height, so the total goes up.',
} as const;

/** The area under a curve is collected, and its total is a curve with the height as its slope. */
export function Area({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'area'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { curve: frame, area, start } = curves[chosen] ?? curves[0];

  const { height, total, signs, paths } = useMemo(() => {
    const [read, sum] = [readFormula(frame.formula), readFormula(area)];
    return {
      height: (x: number) => read(x)[0],
      total: sum,
      // The total goes up where the height is above zero.
      signs: signsOf(sum, 1, start, frame.to),
      paths: { height: pathOf(read, frame), total: pathOf(sum, frame, start, frame.to) },
    };
  }, [frame, area, start]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, signs.stops, start, 'again');
  const inside = Math.max(start, x);
  const stop = nearIn(frame, signs.stops, inside);
  const at = isMine ? (stop?.x ?? inside) : inside;
  const [now, sum] = [height(at), total(at)[0]];
  const sign = stop ? 0 : (signs.parts.find(({ to }) => at <= to)?.sign ?? 0);
  const place = `x = ${formatMoving(at, 1)}`;
  const tangent = tangentOf(total, frame, at);

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Curve"
            names={curves.map(({ name }) => name)}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart(curves[index]?.start ?? 0);
            }}
          />
          <Slider
            label="x"
            value={inside}
            text={`${place}, area ${formatMoving(sum, 2)}. ${says[sign]}`}
            from={start}
            to={frame.to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage}>
        <Plot
          frame={frame}
          className={styles.canDrag}
          {...drag}
          lines={
            <>
              {signs.parts
                .filter(({ from }) => from < at)
                .map(({ from, to, sign: tone }) => (
                  <polygon
                    key={from}
                    className={styles.area}
                    points={areaOf(height, frame, from, Math.min(to, at))}
                    {...toneOf(tone)}
                  />
                ))}
              <Guide frame={frame} x={at} y={Math.max(now, sum, 0)} foot={Math.min(now, sum, 0)} />
              {tangent && <line className={styles.tangent} {...tangent} />}
              <path className={styles.second} d={paths.total} />
              <path className={styles.first} d={paths.height} />
            </>
          }
        >
          <Dot frame={frame} x={at} y={now} sign={1} />
          <Dot frame={frame} x={at} y={sum} look="held" />
        </Plot>
      </div>
      <Now text={says[sign]} sign={sign} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(at, 2), name: 'x' },
          { value: formatMoving(now, 2), name: 'Height', line: 'first' },
          { value: formatMoving(sum, 2), name: 'Area so far', line: 'second' },
        ]}
      />
    </Scene>
  );
}
