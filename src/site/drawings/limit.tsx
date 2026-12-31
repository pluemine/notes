'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readLimit } from '@/plot/limit';
import { acrossIn, downIn, pathOf, type Frame } from '../plot/frame';
import { decimalsUpTo, formatMoving } from '../plot/numbers';
import { Dot, Guide, Plot } from '../plot/plot';
import styles from './drawing.module.css';
import { arrival, Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { useApproach } from './use-approach';

type Shows = DrawingOf<'limit'>['shows'];

/** What the two sizes and the result are called. */
const sizes: Record<Shows, readonly [first: string, second: string, result: string]> = {
  over: ['Top', 'Bottom', 'Top / bottom'],
  times: ['Width', 'Height', 'Area'],
  minus: ['First', 'Second', 'Gap'],
  power: ['Base', 'Power', 'Result'],
};

/** An upright line between two heights. */
const upright = (frame: Frame, x: number, from: number, to: number) => ({
  x1: acrossIn(frame, x),
  x2: acrossIn(frame, x),
  y1: downIn(frame, from),
  y2: downIn(frame, to),
});

/** A line through a place, from one side of the frame to the other. */
const through = (frame: Frame, x: number, y: number, slope: number) => ({
  x1: 0,
  x2: 100,
  y1: downIn(frame, y + slope * (frame.from - x)),
  y2: downIn(frame, y + slope * (frame.to - x)),
});

/** Two sizes change as x comes closer to a place, and a number is made of them. */
export function Limit({
  drawing: { shows, hasTangents, curves },
  formulas,
  names,
}: {
  drawing: DrawingOf<'limit'>;
  formulas: ReactNode[];
  /** The names of the examples as they are written. */
  names: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const { way, isMine, move, restart } = useApproach(stage);
  const example = curves[chosen] ?? curves[0];
  const { zoomsAt, limit, says } = example;

  const { first, second, result, placeAt, frameAt, write } = useMemo(() => {
    const read = readLimit(shows, example);
    const ends = [example.start, example.end];
    /** Writes a size with as many decimals as its larger end leaves room for. */
    const writer = (size: (x: number) => number) => {
      const values = ends.map(size);
      const largest = Math.max(...values.map(Math.abs));
      const decimals = largest < 10 ? 3 : decimalsUpTo(largest);
      const written = values.map((value) => formatMoving(value, decimals));
      const widest = written.reduce((a, b) => (a.length >= b.length ? a : b));
      return (x: number) => ({ value: formatMoving(size(x), decimals), widest });
    };
    return {
      ...read,
      write: {
        x: writer((x) => x),
        first: writer((x) => read.first(x)[0]),
        second: writer((x) => read.second(x)[0]),
        result: writer((x) => read.result(x)[0]),
      },
    };
  }, [shows, example]);

  const x = placeAt(way);
  const frame = frameAt(x);
  const [[a], [b], [made]] = [first(x), second(x), result(x)];
  const [firstName, secondName, resultName] = sizes[shows];
  const said = way < arrival ? says.way : says.end;
  const place = `x = ${write.x(x).value}`;
  const isPair = shows === 'over' || shows === 'minus';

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
            label={example.end > example.start ? 'Further' : 'Closer'}
            value={way}
            text={`${place}, ${resultName.toLowerCase()} ${write.result(x).value}`}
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
          frame={frame}
          lines={
            <>
              {zoomsAt !== undefined && zoomsAt !== 0 && <Guide frame={frame} x={zoomsAt} />}
              {hasTangents &&
                zoomsAt !== undefined &&
                [first(zoomsAt), second(zoomsAt)].map(([y, slope], index) => (
                  <line
                    key={index}
                    className={styles.asymptote}
                    {...through(frame, zoomsAt, y, slope)}
                  />
                ))}
              {shows === 'power' && limit !== undefined && (
                <line className={styles.asymptote} {...through(frame, 0, limit, 0)} />
              )}
              {shows === 'times' && (
                <rect
                  className={styles.area}
                  x={acrossIn(frame, 0)}
                  y={downIn(frame, b)}
                  width={acrossIn(frame, a) - acrossIn(frame, 0)}
                  height={downIn(frame, 0) - downIn(frame, b)}
                />
              )}
              {shows !== 'power' && <path className={styles.second} d={pathOf(second, frame)} />}
              {isPair && <path className={styles.first} d={pathOf(first, frame)} />}
              {shows === 'power' && <path className={styles.first} d={pathOf(result, frame)} />}
              {shows === 'minus' && (
                <line className={styles.distance} {...upright(frame, x, a, b)} />
              )}
              {shows !== 'minus' && (
                <Guide frame={frame} x={x} y={shows === 'power' ? made : Math.max(a, b)} foot={0} />
              )}
            </>
          }
        >
          <Dot frame={frame} x={x} y={0} name={place} isBelow look="open" />
          {isPair && <Dot frame={frame} x={x} y={a} sign={1} />}
          {shows !== 'power' && <Dot frame={frame} x={x} y={b} />}
          {shows === 'power' && <Dot frame={frame} x={x} y={made} look="held" />}
        </Plot>
      </div>
      <Now text={said} sign={way < arrival ? 0 : 1} isLive={isMine} />
      <Figures
        items={[
          { ...write.first(x), name: firstName, line: isPair ? 'first' : undefined },
          { ...write.second(x), name: secondName, line: shows === 'power' ? undefined : 'second' },
          { ...write.result(x), name: resultName, line: shows === 'times' ? 'first' : undefined },
        ]}
      />
    </Scene>
  );
}
