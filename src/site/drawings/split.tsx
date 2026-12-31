'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readSplit } from '@/plot/area';
import { readFormula, type Formula } from '@/plot/formula';
import { areaOf, pathOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

const asFormula =
  (height: (x: number) => number): Formula =>
  (x) => [height(x), NaN, NaN];

/** Simple curves are added one after another, until they are the curve that was asked about. */
export function Split({
  drawing: { curves },
  formulas,
  names,
  pieces,
}: {
  drawing: DrawingOf<'split'>;
  formulas: ReactNode[];
  names: ReactNode[];
  /** The names of the pieces of each example. */
  pieces: ReactNode[][];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { over, says } = example;

  const { areas, sumAt, areaAt, still } = useMemo(() => {
    const read = readSplit(example);
    return {
      ...read,
      still: {
        whole: pathOf(readFormula(example.whole), example),
        pieces: read.heights.map((height) => pathOf(asFormula(height), example)),
      },
    };
  }, [example]);

  const height = (x: number) => sumAt(x, way);
  const write = (value: number) => formatMoving(value, 2);
  const widest = write(Math.max(...[0, 0.5, 1].map(areaAt).map(Math.abs)));

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Example"
            names={names}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider
            label="Add up"
            value={way}
            text={`Area together ${write(areaAt(way))}`}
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
              <polygon className={styles.area} points={areaOf(height, example, ...over)} />
              {still.pieces.map((path, index) => (
                <path key={index} className={styles.faint} d={path} />
              ))}
              <path className={styles.asymptote} d={still.whole} />
              <path className={styles.first} d={pathOf(asFormula(height), example)} />
            </>
          }
        />
      </div>
      <Now
        text={way < arrival ? says.way : says.end}
        sign={way < arrival ? 0 : 1}
        isLive={isMine}
      />
      <Figures
        items={[
          ...areas.map((area, index) => ({
            value: write(area),
            name: pieces[chosen]?.[index],
          })),
          { value: write(areaAt(way)), widest, name: 'Together', line: 'first' as const },
        ]}
      />
    </Scene>
  );
}
