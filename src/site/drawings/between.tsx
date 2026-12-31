'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { spread } from '@/plot/area';
import { signsOf } from '@/plot/signs';
import { areaBetween, readBetween } from '@/plot/solid';
import { cornersOf, lineOf } from '../plot/frame';
import { formatMoving } from '../plot/numbers';
import { Dot, Plot, toneOf } from '../plot/plot';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

const says = {
  upright: {
    [-1]: 'Now the other curve is on top, so subtract the other way round.',
    0: 'The two curves meet, so the strip has no height here.',
    1: 'A strip is as high as the upper curve less the lower one.',
  },
  lying: {
    [-1]: 'Now the other curve is on the right, so subtract the other way round.',
    0: 'The two curves meet, so the strip has no length here.',
    1: 'A lying strip is as long as the right curve less the left one.',
  },
} as const;

/** The area between two curves is collected, one thin strip after the other. */
export function Between({
  drawing: { curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'between'>;
  formulas: ReactNode[];
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const example = curves[chosen] ?? curves[0];
  const { over, isLying = false } = example;
  const [from, to] = over;
  // A little room at both ends, where the strip waits.
  const rest = (to - from) * 0.06;
  const way = isLying ? { from: from - rest, to: to + rest } : example;

  const { firstAt, secondAt, gapAt, edgesTo, signs, paths } = useMemo(() => {
    const read = readBetween(example);
    const places = spread(...example.over, 200);
    // The sign of the gap itself is looked for, so it takes the place of a slope.
    const gap = (along: number) => [0, read.gapAt(along), NaN] as const;
    return {
      ...read,
      signs: signsOf(gap, 1, ...example.over),
      paths: [read.firstAt, read.secondAt].map((edge) => lineOf(example, places.map(edge))),
    };
  }, [example]);

  const { x, isMine, move, restart, drag } = useJourney(
    stage,
    { ...example, ...way },
    signs.stops,
    from,
    'again',
  );
  const inside = Math.min(to, Math.max(from, x));
  const stop = nearIn({ ...example, ...way }, signs.stops, inside);
  const at = isMine ? (stop?.x ?? inside) : inside;
  const isEnd = at === from || at === to;
  const sign = stop && !isEnd ? 0 : (signs.parts.find((part) => at <= part.to)?.sign ?? 0);
  const words = says[isLying ? 'lying' : 'upright'];
  const letter = isLying ? 'y' : 'x';
  const crossings = signs.parts.map((part) => part.to).filter((place) => place < at);
  const area = areaBetween(gapAt, [from, ...crossings, at]);

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Area"
            names={names}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              restart(curves[index]?.over[0] ?? 0);
            }}
          />
          <Slider
            label={letter}
            value={inside}
            text={`${letter} = ${formatMoving(at, 1)}, area ${formatMoving(area, 2)}. ${words[sign]}`}
            from={from}
            to={to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage}>
        <Plot
          frame={example}
          {...(isLying ? {} : { ...drag, className: styles.canDrag })}
          lines={
            <>
              {signs.parts
                .filter((part) => part.from < at)
                .map((part) => (
                  <polygon
                    key={part.from}
                    className={styles.area}
                    points={cornersOf(example, edgesTo(Math.min(part.to, at), part.from))}
                    {...toneOf(part.sign)}
                  />
                ))}
              <path className={styles.second} d={paths[1]} />
              <path className={styles.first} d={paths[0]} />
              <path
                className={styles.curve}
                d={lineOf(example, [firstAt(at), secondAt(at)])}
                {...toneOf(sign)}
              />
            </>
          }
        >
          <Dot frame={example} x={firstAt(at)[0]} y={firstAt(at)[1]} sign={1} />
          <Dot frame={example} x={secondAt(at)[0]} y={secondAt(at)[1]} />
        </Plot>
      </div>
      <Now text={words[sign]} sign={sign} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(at, 2), name: letter },
          { value: formatMoving(Math.abs(gapAt(at)), 2), name: isLying ? 'Length' : 'Height' },
          { value: formatMoving(area, 2), name: 'Area so far' },
        ]}
      />
    </Scene>
  );
}
