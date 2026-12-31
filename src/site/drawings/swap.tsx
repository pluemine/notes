'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readSwap, spread } from '@/plot/area';
import { cornersOf, lineOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

const strips = 10;
/** The places on the top of one strip. */
const detail = 12;

/** The strips of an area in x become the strips of an area in u. Each one keeps its size. */
export function Swap({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'swap'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { start, end, says } = example;

  const { area, across, pointAt, strip } = useMemo(() => {
    const edges = spread(start, end, strips);
    return {
      ...readSwap(example),
      strip: edges.slice(1).map((to, index) => spread(edges[index] ?? start, to, detail)),
    };
  }, [example, start, end]);

  const tops = strip.map((places) => places.map((x) => pointAt(x, way)));
  const [left, right] = [across(start, way), across(end, way)];
  const letter = way < 0.5 ? 'x' : 'u';
  const total = formatMoving(area, 2);

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Integral"
            names={curves.map(({ name }) => name)}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart();
            }}
          />
          <Slider
            label="x to u"
            value={way}
            text={`From ${formatMoving(left, 2)} to ${formatMoving(right, 2)}, area ${total}`}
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
              {tops.map((places, index) => (
                <polygon
                  key={index}
                  className={styles.area}
                  data-strong={index % 2 === 1}
                  points={cornersOf(example, [
                    [places[0]?.[0] ?? 0, 0],
                    ...places,
                    [places.at(-1)?.[0] ?? 0, 0],
                  ])}
                />
              ))}
              <path className={styles.first} d={lineOf(example, tops.flat())} />
            </>
          }
        >
          <Dot frame={example} x={left} y={0} look="open" />
          <Dot frame={example} x={right} y={0} look="open" />
        </Plot>
      </div>
      <Now
        text={way < arrival ? says.way : says.end}
        sign={way < arrival ? 0 : 1}
        isLive={isMine}
      />
      <Figures
        items={[
          { value: formatMoving(left, 2), name: `${letter} from` },
          { value: formatMoving(right, 2), name: `${letter} to` },
          { value: total, name: 'Area' },
        ]}
      />
    </Scene>
  );
}
