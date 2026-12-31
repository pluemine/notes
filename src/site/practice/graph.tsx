import type { Question } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { MathText } from '../math/math-text';
import { areaOf, pathOf } from '../plot/frame';
import { formatNumber } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './practice.module.css';

/** A curve that stays still, with the places that the answer names. */
export function Graph({
  graph: { curve, marks, area, floor },
}: {
  graph: NonNullable<Question['graph']>;
}) {
  const formula = readFormula(curve.formula);
  const lower = floor === undefined ? undefined : readFormula(floor);
  const middle = (curve.top + curve.bottom) / 2;
  return (
    <figure className={styles.graph}>
      <figcaption>
        <MathText math={curve.math} />
      </figcaption>
      <Plot
        frame={curve}
        className={styles.plot}
        lines={
          <>
            {area && (
              <polygon
                points={areaOf((x) => formula(x)[0], curve, ...area, lower && ((x) => lower(x)[0]))}
                className={styles.area}
              />
            )}
            {lower && <path d={pathOf(lower, curve)} className={styles.curve} />}
            <path d={pathOf(formula, curve)} className={styles.curve} />
          </>
        }
      >
        {marks.map((x) => {
          const [y] = formula(x);
          const name = `(${formatNumber(x)}, ${formatNumber(y)})`;
          return <Dot key={x} frame={curve} x={x} y={y} name={name} isBelow={y < middle} />;
        })}
      </Plot>
    </figure>
  );
}
