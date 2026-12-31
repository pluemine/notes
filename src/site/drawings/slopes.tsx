'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula, type Formula } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { pathOf, tangentOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Guide, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

const says = {
  [-1]: 'The curve falls here, so its slope is drawn below zero.',
  0: 'The curve is level here, so its slope is zero.',
  1: 'The curve rises here, so its slope is drawn above zero.',
} as const;

/** The slope at every place of a curve is put down as a height, and makes a second curve. */
export function Slopes({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'slopes'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { curve: frame, start } = curves[chosen] ?? curves[0];

  const { read, slopes, signs, path } = useMemo(() => {
    const formula = readFormula(frame.formula);
    const derivative: Formula = (x) => [formula(x)[1], NaN, NaN];
    return {
      read: formula,
      slopes: derivative,
      signs: signsOf(formula, 1, start, frame.to),
      path: pathOf(formula, frame),
    };
  }, [frame, start]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, signs.stops, start, 'again');
  const inside = Math.max(start, x);
  const stop = nearIn(frame, signs.stops, inside);
  const at = isMine ? (stop?.x ?? inside) : inside;
  const [height, slope] = read(at);
  const sign = stop ? 0 : (signs.parts.find(({ to }) => at <= to)?.sign ?? 0);
  const tangent = tangentOf(read, frame, at);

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
              restart(curves[index]?.start ?? 0);
            }}
          />
          <Slider
            label="x"
            value={inside}
            text={`x = ${formatMoving(at, 1)}, slope ${formatMoving(slope, 2)}. ${says[sign]}`}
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
              <Guide
                frame={frame}
                x={at}
                y={Math.max(height, slope, 0)}
                foot={Math.min(height, slope, 0)}
              />
              <path className={styles.second} d={pathOf(slopes, frame, start, at)} />
              <path className={styles.first} d={path} />
              {tangent && <line className={styles.tangent} {...tangent} />}
            </>
          }
        >
          <Dot frame={frame} x={at} y={height} sign={1} />
          <Dot frame={frame} x={at} y={slope} look="held" />
        </Plot>
      </div>
      <Now text={says[sign]} sign={sign} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(at, 2), name: 'x' },
          { value: formatMoving(height, 2), name: 'Height', line: 'first' },
          { value: formatMoving(slope, 2), name: 'Slope', line: 'second' },
        ]}
      />
    </Scene>
  );
}
