'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { areaUnder } from '@/plot/area';
import { readFormula } from '@/plot/formula';
import { areaOf, pathOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Guide, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, noEnd, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

/** Two endless areas grow side by side. What is known of one of them tells about the other. */
export function Compare({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'compare'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { start, to, total, says } = example;

  const { asked, known } = useMemo(() => {
    const curveOf = (formula: string) => {
      const read = readFormula(formula);
      const height = (x: number) => read(x)[0];
      return { height, path: pathOf(read, example) };
    };
    return { asked: curveOf(example.asked), known: curveOf(example.known) };
  }, [example]);

  const x = start + (to - start) * way;
  const [one, other] = [asked, known].map(({ height }) =>
    formatMoving(areaUnder(height, start, x), 2),
  ) as [string, string];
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
            label="Further"
            value={way}
            text={`x = ${formatMoving(x, 1)}, area asked for ${one}, area known ${other}`}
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
              <polygon className={styles.rest} points={areaOf(known.height, example, start, x)} />
              <polygon className={styles.area} points={areaOf(asked.height, example, start, x)} />
              <Guide
                frame={example}
                x={x}
                y={Math.max(asked.height(x), known.height(x))}
                foot={0}
              />
              <path className={styles.second} d={known.path} />
              <path className={styles.first} d={asked.path} />
            </>
          }
        />
      </div>
      <Now text={isDone ? says.end : says.way} sign={isDone ? 1 : 0} isLive={isMine} />
      <Figures
        items={[
          { value: one, name: 'Asked, so far', line: 'first' },
          { value: other, name: 'Known, so far', line: 'second' },
          { value: total === undefined ? noEnd : formatNumber(total), name: 'Known, all of it' },
        ]}
      />
    </Scene>
  );
}
