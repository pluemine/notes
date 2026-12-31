'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { signsOf, type Order, type Sign, type Stop } from '@/plot/signs';
import { pathOf, tangentOf } from '../plot/frame';
import { formatMoving, formatNumber } from '../plot/numbers';
import { Dot, Guide, Plot, toneOf } from '../plot/plot';
import { SignStrip } from '../plot/sign-strip';
import styles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

type Shows = DrawingOf<'trace'>['shows'];

const nameOf = (before: Sign, after: Sign) =>
  before > after ? 'peak' : before < after ? 'valley' : undefined;

function sayAtStop(shows: Shows, { cause, before, after }: Stop): string {
  if (shows === 'slope') {
    const turn = nameOf(before, after);
    const start = cause === 'zero' ? 'The slope is zero' : 'The slope is missing at the corner';
    return turn
      ? `${start}, and its sign changes. This is a ${turn}.`
      : `${start}, but the sign is the same on both sides. No turn.`;
  }
  const start = cause === 'zero' ? 'The bend is zero' : 'The tangent stands upright';
  return before === after
    ? `${start}, but it is the same on both sides. Not an inflection point.`
    : `${start}, and the bend changes. This is an inflection point.`;
}

const sayBetween: Record<Shows, Record<Sign, string>> = {
  slope: {
    1: 'The slope is above zero, so the curve rises.',
    0: 'The slope is zero, so the curve is level.',
    [-1]: 'The slope is below zero, so the curve falls.',
  },
  bend: {
    1: 'The slope is growing. The curve bends up, above its tangent.',
    0: 'The slope stays the same. The curve is straight.',
    [-1]: 'The slope is shrinking. The curve bends down, below its tangent.',
  },
};

/** A point moves along a curve, and the sign of its slope or its bend is told below. */
export function Trace({
  drawing: { shows, curves },
  formulas,
}: {
  drawing: DrawingOf<'trace'>;
  /** The formulas as they are written, one for each curve. */
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const { curve: frame, start } = curves[chosen] ?? curves[0];
  const stage = useRef<HTMLDivElement>(null);
  const order: Order = shows === 'slope' ? 1 : 2;

  const { formula, signs, paths } = useMemo(() => {
    const read = readFormula(frame.formula);
    const found = signsOf(read, order, frame.from, frame.to);
    return {
      formula: read,
      signs: found,
      paths: found.parts.map(({ from, to, sign }) => ({
        sign,
        path: pathOf(read, frame, from, to),
      })),
    };
  }, [frame, order]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, signs.stops, start);
  const stop = nearIn(frame, signs.stops, x);
  const place = stop?.x ?? x;
  // A stop holds on to the point only while the visitor moves it.
  const at = isMine ? place : x;
  const [, slope, bend] = formula(place);
  const value = shows === 'slope' ? slope : bend;
  const sign = stop ? 0 : (signs.parts.find(({ to }) => place <= to)?.sign ?? 0);
  const said = stop ? sayAtStop(shows, stop) : sayBetween[shows][sign];
  const tangent = Number.isFinite(slope) ? tangentOf(formula, frame, at) : undefined;
  const shown = Number.isFinite(value) ? formatMoving(value, 1) : 'missing';

  return (
    <Scene
      actions={
        <>
          {curves.length > 1 && (
            <Choices
              label="Curve"
              names={curves.map(({ name }) => name)}
              chosen={chosen}
              onChoose={(index) => {
                setChosen(index);
                restart(curves[index]?.start ?? 0);
              }}
            />
          )}
          <Slider
            label="x"
            value={x}
            text={`x is ${formatNumber(place)}. ${said}`}
            from={frame.from}
            to={frame.to}
            onChange={move}
          />
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <div ref={stage}>
        <Plot
          frame={frame}
          className={styles.canDrag}
          {...drag}
          lines={
            <>
              {signs.stops.map((item) => (
                <Guide key={item.x} frame={frame} x={item.x} y={formula(item.x)[0]} />
              ))}
              {paths.map(({ path, sign: tone }, index) => (
                <path key={index} d={path} className={styles.curve} {...toneOf(tone)} />
              ))}
              {tangent && <line className={styles.tangent} {...tangent} />}
            </>
          }
        >
          {signs.stops.map((item) => (
            <Dot key={item.x} frame={frame} x={item.x} y={formula(item.x)[0]} look="open" />
          ))}
          <Dot frame={frame} x={at} y={formula(at)[0]} look="held" />
        </Plot>
        <SignStrip frame={frame} signs={signs} order={order} at={place} />
      </div>
      <Now text={said} sign={sign} isLive={isMine} />
      <Figures
        items={[
          { value: formatMoving(place, 1), name: 'x' },
          { value: shown, name: shows === 'slope' ? 'Slope' : 'Second derivative' },
        ]}
      />
    </Scene>
  );
}
