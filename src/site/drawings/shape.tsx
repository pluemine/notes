'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { spread } from '@/plot/area';
import type { DrawingOf } from '@/content/chapter';
import { readFigure } from '@/plot/figure';
import { readFormula } from '@/plot/formula';
import { Figure } from '../plot/figure';
import { formatMoving, withUnit } from '../plot/numbers';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useJourney } from './use-journey';

/** A shape is moved, and the sizes that belong together are read from it. */
export function Shape({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'shape'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const example = curves[chosen] ?? curves[0];
  const { figure, moves, from, to, says } = example;

  const { draw, sizes } = useMemo(
    () => ({
      draw: readFigure(example.figure),
      sizes: example.sizes.map(({ name, value, unit, decimals }) => {
        const size = readFormula(value);
        const write = (x: number) => withUnit(formatMoving(size(x)[0], decimals), unit);
        const widest = spread(example.from, example.to, 40)
          .map(write)
          .reduce((a, b) => (a.length >= b.length ? a : b));
        return { name, write, widest };
      }),
    }),
    [example],
  );

  const { x, isMine, move, restart } = useJourney(stage, { ...figure, from, to }, [], from);
  const items = sizes.map(({ name, write, widest }) => ({ name, value: write(x), widest }));

  return (
    <Scene
      actions={
        <>
          {curves.length > 1 && (
            <Choices
              label="Shape"
              names={names}
              chosen={chosen}
              onChoose={(index) => {
                setChosen(index);
                restart(curves[index]?.from ?? 0);
              }}
            />
          )}
          <Slider
            label={moves}
            value={x}
            text={items.map(({ name, value }) => `${name} ${value}`).join(', ')}
            from={from}
            to={to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage} className={styles.shape}>
        <Figure figure={figure} drawn={draw(x)} />
      </div>
      <Now text={says} sign={1} isLive={isMine} />
      <Figures items={items} />
    </Scene>
  );
}
