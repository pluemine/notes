'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { pathOf } from '../plot/frame';
import { formatNumber } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import styles from './drawing.module.css';
import { Now, Slider } from './parts';
import { Scene } from './scene';

/** The shortest stretch, as a share of the width. */
const least = 0.08;

/** Two ends that move, and the places between them that can hold the highest and lowest value. */
export function Range({
  drawing: { curve: frame, start },
  formula: written,
}: {
  drawing: DrawingOf<'range'>;
  formula: ReactNode;
}) {
  const [[from, to], setEnds] = useState(start);
  const [isMine, setIsMine] = useState(false);
  const { formula, stops, whole } = useMemo(() => {
    const read = readFormula(frame.formula);
    return {
      formula: read,
      stops: signsOf(read, 1, frame.from, frame.to).stops,
      whole: pathOf(read, frame),
    };
  }, [frame]);

  const places = [
    { x: from, what: 'Left end' },
    ...stops.filter(({ x }) => x > from && x < to).map(({ x }) => ({ x, what: 'Critical point' })),
    { x: to, what: 'Right end' },
  ].map((place) => ({ ...place, value: Number(formula(place.x)[0].toFixed(2)) }));
  const values = places.map(({ value }) => value);
  const [highest, lowest] = [Math.max(...values), Math.min(...values)];
  const signOfPlace = (value: number) => (value === highest ? 1 : value === lowest ? -1 : 0);
  const where = (value: number) =>
    places
      .filter((place) => place.value === value)
      .map(({ x, what }) =>
        what === 'Critical point' ? `x = ${formatNumber(x)}` : what.toLowerCase(),
      )
      .join(' and ');

  const room = (frame.to - frame.from) * least;
  const move = (left: number, right: number) => {
    setIsMine(true);
    setEnds([left, right]);
  };

  return (
    <Scene
      actions={
        <>
          <Slider
            label="Left"
            value={from}
            text={formatNumber(from)}
            from={frame.from}
            to={frame.to}
            onChange={(value) => {
              move(Math.min(value, to - room), to);
            }}
          />
          <Slider
            label="Right"
            value={to}
            text={formatNumber(to)}
            from={frame.from}
            to={frame.to}
            onChange={(value) => {
              move(from, Math.max(value, from + room));
            }}
          />
        </>
      }
    >
      <div className={styles.formula}>{written}</div>
      <Plot
        frame={frame}
        lines={
          <>
            <path d={whole} className={styles.faint} />
            <Guide frame={frame} x={from} />
            <Guide frame={frame} x={to} />
            <path d={pathOf(formula, frame, from, to)} className={styles.curve} />
          </>
        }
      >
        {places.map(({ x, value }, index) => (
          <Dot
            key={index}
            frame={frame}
            x={x}
            y={value}
            sign={signOfPlace(value)}
            isBelow={value === lowest}
            name={value === highest ? 'Highest' : value === lowest ? 'Lowest' : undefined}
          />
        ))}
      </Plot>
      <ul className={styles.places}>
        {places.map(({ x, what, value }, index) => (
          <li key={index} {...toneOf(signOfPlace(value))}>
            <small>
              {what}, x = {formatNumber(x)}
            </small>
            <b>{formatNumber(value)}</b>
          </li>
        ))}
        {/* Room for the places outside the range, so nothing moves when one comes in. */}
        {stops.slice(places.length - 2).map(({ x }) => (
          <li key={`outside ${x}`} className={styles.outside} aria-hidden>
            <small>x</small>
            <b>0</b>
          </li>
        ))}
      </ul>
      <Now isLive={isMine} text={`Highest at ${where(highest)}. Lowest at ${where(lowest)}.`} />
    </Scene>
  );
}
