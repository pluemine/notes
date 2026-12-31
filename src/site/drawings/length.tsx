'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { spread } from '@/plot/area';
import { readFormula } from '@/plot/formula';
import { readLength } from '@/plot/solid';
import { lineOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** Corners are marked as long as they stand apart from each other. */
const mostMarked = 17;

/** Straight pieces are cut in half again and again, until they lie on the curve. */
export function Length({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'length'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { says } = example;

  const { cornersAt, lengthOf, length, path } = useMemo(() => {
    const read = readFormula(example.formula);
    const places = spread(...example.over, 240).map((x) => [x, read(x)[0]] as const);
    return { ...readLength(example), path: lineOf(example, places) };
  }, [example]);

  const { corners, count } = cornersAt(way);
  const sum = formatMoving(lengthOf(corners), 3);
  const isDone = way >= arrival;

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
            label="Cut"
            value={way}
            text={`${count} pieces, together ${sum}`}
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
              <path className={styles.faint} d={path} />
              <path className={styles.first} d={lineOf(example, corners)} />
            </>
          }
        >
          {corners.length <= mostMarked &&
            corners.map(([x, y], index) => (
              <Dot key={index} frame={example} x={x} y={y} look="open" />
            ))}
        </Plot>
      </div>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          { value: String(count), widest: '64', name: 'Pieces' },
          { value: sum, name: 'Together', line: 'first' },
          { value: formatMoving(length, 3), name: 'Curve', line: 'rest' },
        ]}
      />
    </Scene>
  );
}
