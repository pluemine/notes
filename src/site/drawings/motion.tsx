'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFigure } from '@/plot/figure';
import { readFormula, type Jet } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { pathOf, tangentOf } from '../plot/frame';
import { decimalsUpTo, formatMoving, withUnit } from '../plot/numbers';
import { Dot, Guide, toneOf } from '../plot/plot';
import { Beside } from './beside';
import drawingStyles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

type Example = DrawingOf<'motion'>['curves'][number];

const samples = 60;
/** A bend this small, beside its slope, is only the error of the sum. */
const nothing = 1e-6;

/** Everything about an example that stays the same while the time runs. */
function read({ curve, figure, moment }: Example) {
  const formula = readFormula(curve.formula);
  const { parts, stops } = signsOf(formula, 1, curve.from, curve.to);
  const slopes = Array.from({ length: samples + 1 }, (_, index) =>
    Math.abs(formula(curve.from + ((curve.to - curve.from) * index) / samples)[1]),
  );
  return {
    formula,
    draw: readFigure(figure),
    parts: parts.map(({ from, to, sign }) => ({
      to,
      sign,
      path: pathOf(formula, curve, from, to),
    })),
    places: [
      { x: moment.at, says: moment.says },
      ...stops.map(({ x }) => ({ x, says: undefined })),
    ],
    fastest: Math.max(...slopes),
  };
}

/** Says which way a size goes, and whether its rate grows or shrinks. */
function sayBetween(name: string, [, slope, bend]: Jet): string {
  const start = `The ${name} goes ${slope > 0 ? 'up' : 'down'}`;
  if (Math.abs(bend) < Math.abs(slope) * nothing) return `${start} at a steady rate.`;
  return `${start}, ${slope * bend > 0 ? 'faster and faster' : 'slower and slower'}.`;
}

/** A shape changes with time, and the slope of a curve over time tells the rate of one size. */
export function Motion({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'motion'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const example = curves[chosen] ?? curves[0];
  const { curve: frame, asked, time, figure } = example;
  const stage = useRef<HTMLDivElement>(null);
  const { formula, draw, parts, places, fastest } = useMemo(() => read(example), [example]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, places, frame.from, 'again');
  const place = nearIn(frame, places, x);
  // The numbers rest on a place while the point passes it, so they agree with the words.
  const exact = place?.x ?? x;
  // The shape itself rests there only while the visitor moves the point.
  const at = isMine ? exact : x;
  const now = formula(exact);
  const tangent = tangentOf(formula, frame, at);
  const sign = parts.find(({ to }) => at <= to)?.sign ?? 0;
  const name = asked.name.toLowerCase();
  const said = place
    ? (place.says ?? `For a moment the ${name} stands still.`)
    : sayBetween(name, now);
  const writeSize = (size: number) =>
    withUnit(formatMoving(size, decimalsUpTo(frame.top)), asked.unit);
  const writeRate = (rate: number) =>
    withUnit(formatMoving(rate, decimalsUpTo(fastest)), `${asked.unit}/${time}`);

  return (
    <Scene
      actions={
        <>
          {curves.length > 1 && (
            <Choices
              label="Example"
              names={curves.map((item) => item.name)}
              chosen={chosen}
              onChoose={(index) => {
                setChosen(index);
                restart(curves[index]?.curve.from ?? 0);
              }}
            />
          )}
          <Slider
            label="Time"
            value={x}
            text={`${withUnit(formatMoving(exact, 1), time)}. ${said}`}
            from={frame.from}
            to={frame.to}
            onChange={move}
          />
        </>
      }
    >
      <div className={drawingStyles.formula}>{formulas[chosen]}</div>
      <Beside
        stage={stage}
        shape={{ figure, drawn: { labels: draw(exact).labels, strokes: draw(at).strokes } }}
        up={asked.name}
        across="Time"
        frame={frame}
        {...drag}
        lines={
          <>
            <Guide frame={frame} x={example.moment.at} y={formula(example.moment.at)[0]} />
            {parts.map(({ path, sign: tone }, index) => (
              <path key={index} d={path} className={drawingStyles.curve} {...toneOf(tone)} />
            ))}
            {tangent && <line className={drawingStyles.tangent} {...tangent} />}
          </>
        }
      >
        {places.map(({ x: stop }) => (
          <Dot key={stop} frame={frame} x={stop} y={formula(stop)[0]} look="open" />
        ))}
        <Dot frame={frame} x={at} y={formula(at)[0]} look="held" />
      </Beside>
      <Now text={said} sign={place ? 0 : sign} isLive={isMine} />
      <Figures
        items={[
          { value: writeSize(now[0]), widest: writeSize(frame.top), name: asked.name },
          { value: writeRate(now[1]), widest: writeRate(fastest), name: 'Rate' },
        ]}
      />
    </Scene>
  );
}
