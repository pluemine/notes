'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { acrossIn, downIn, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** A point goes along a curve towards its asymptote, and the distance between them is measured. */
export function Approach({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'approach'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const { curve: frame, line, start, end, says } = curves[chosen] ?? curves[0];

  const { formula, path, straight } = useMemo(() => {
    const read = readFormula(frame.formula);
    return {
      formula: read,
      path: pathOf(read, frame),
      straight: 'x' in line ? undefined : readFormula(line.formula),
    };
  }, [frame, line]);

  const x = start + (end - start) * way;
  const [y] = formula(x);
  // The nearest point of the line, straight across from an upright one and straight above any other.
  const target = straight ? { x, y: straight(x)[0] } : { x: 'x' in line ? line.x : x, y };
  const distance = Math.abs(straight ? y - target.y : x - target.x);
  const place = `x is ${formatNumber(x)}, and the line is ${formatNumber(distance)} away.`;

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Line"
            names={curves.map(({ name }) => name)}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider label="Closer" value={way} text={place} from={0} to={1} onChange={move} />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage}>
        <Plot
          frame={frame}
          lines={
            <>
              <line
                className={styles.asymptote}
                x1={straight ? 0 : acrossIn(frame, target.x)}
                x2={straight ? 100 : acrossIn(frame, target.x)}
                y1={straight ? downIn(frame, straight(frame.from)[0]) : 0}
                y2={straight ? downIn(frame, straight(frame.to)[0]) : 100}
              />
              <path d={path} className={styles.curve} />
              <line
                className={styles.distance}
                x1={acrossIn(frame, x)}
                y1={downIn(frame, y)}
                x2={acrossIn(frame, target.x)}
                y2={downIn(frame, target.y)}
              />
            </>
          }
        >
          <Dot frame={frame} x={x} y={y} look="held" />
        </Plot>
      </div>
      <Now text={says} sign={1} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(x, 1), widest: '000.0', name: 'x' },
          { value: formatMoving(y, 1), widest: '000.0', name: 'f(x)' },
          { value: formatMoving(distance, 2), name: 'Distance' },
        ]}
      />
    </Scene>
  );
}
