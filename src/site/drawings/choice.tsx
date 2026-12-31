'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFigure } from '@/plot/figure';
import { readFormula } from '@/plot/formula';
import { signsOf, type Sign } from '@/plot/signs';
import { pathOf } from '../plot/frame';
import { decimalsUpTo, formatMoving, withUnit } from '../plot/numbers';
import { Dot, Guide, toneOf } from '../plot/plot';
import { Beside } from './beside';
import drawingStyles from './drawing.module.css';
import { Choices, Figures, Now, Slider } from './parts';
import { Scene } from './scene';
import { nearIn, useJourney } from './use-journey';

type Example = DrawingOf<'choice'>['curves'][number];

/** Every place that can be the best: where the slope changes its sign, and the ends. */
function placesOf({ curve, wants, isEndless }: Example) {
  const formula = readFormula(curve.formula);
  const signs = signsOf(formula, 1, curve.from, curve.to);
  const ends = isEndless ? [] : [curve.from, curve.to];
  const places = [
    ...signs.stops.map(({ x }) => ({ x, isEnd: false })),
    ...ends.map((x) => ({ x, isEnd: true })),
  ].map((place) => ({ ...place, value: formula(place.x)[0] }));
  const values = places.map(({ value }) => value);
  const best = wants === 'most' ? Math.max(...values) : Math.min(...values);
  return {
    formula,
    parts: signs.parts,
    places: places.map((place) => ({ ...place, isBest: place.value === best })),
  };
}

/** Says which way is better from here, or what this place is. */
function sayAt(
  { choice, result, wants, best }: Example,
  place: { isEnd: boolean; isBest: boolean } | undefined,
  slope: Sign,
): string {
  const [chosen, given] = [choice.name.toLowerCase(), result.name.toLowerCase()];
  if (place?.isBest) return best;
  if (place?.isEnd) return `This is an end of the range, and it is not the best one.`;
  if (place) {
    const [here, wanted] = wants === 'most' ? ['least', 'most'] : ['most', 'least'];
    return `The slope is zero, but this is the ${here} ${given}, not the ${wanted}.`;
  }
  const isUp = slope > 0 === (wants === 'most');
  const more = wants === 'most' ? 'more' : 'less';
  return `A ${isUp ? 'larger' : 'smaller'} ${chosen} gives ${more} ${given}.`;
}

/** A shape changes with one choice, and a point shows on a curve what that choice gives. */
export function Choice({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'choice'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const example = curves[chosen] ?? curves[0];
  const { curve: frame, choice, result, figure, start } = example;
  const stage = useRef<HTMLDivElement>(null);

  const { formula, parts, places, paths, draw } = useMemo(() => {
    const found = placesOf(example);
    return {
      ...found,
      draw: readFigure(example.figure),
      paths: found.parts.map(({ from, to, sign }) => ({
        sign,
        path: pathOf(found.formula, example.curve, from, to),
      })),
    };
  }, [example]);

  const { x, isMine, move, restart, drag } = useJourney(stage, frame, places, start);
  const place = nearIn(frame, places, x);
  // The numbers rest on a place while the point passes it, so they agree with the words.
  const exact = place?.x ?? x;
  // The shape itself rests there only while the visitor moves the point.
  const at = isMine ? exact : x;
  const drawn = { labels: draw(exact).labels, strokes: draw(at).strokes };
  const sign = parts.find(({ to }) => at <= to)?.sign ?? 0;
  // The choice is written a little less exactly than what comes of it.
  const writeChoice = (size: number) =>
    withUnit(formatMoving(size, Math.max(0, decimalsUpTo(frame.to) - 1)), choice.unit);
  const writeResult = (size: number) =>
    withUnit(formatMoving(size, decimalsUpTo(frame.top)), result.unit);
  const said = sayAt(example, place, sign);

  return (
    <Scene
      actions={
        <>
          {curves.length > 1 && (
            <Choices
              label="Example"
              names={curves.map(({ name }) => name)}
              chosen={chosen}
              onChoose={(index) => {
                setChosen(index);
                restart(curves[index]?.start ?? 0);
              }}
            />
          )}
          <Slider
            label={choice.name}
            value={x}
            text={`${writeChoice(exact)}. ${said}`}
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
        shape={{ figure, drawn, isBest: place?.isBest ?? false }}
        up={result.name}
        across={choice.name}
        frame={frame}
        {...drag}
        lines={
          <>
            {places
              .filter(({ isEnd }) => !isEnd)
              .map(({ x: stop, value: height }) => (
                <Guide key={stop} frame={frame} x={stop} y={height} />
              ))}
            {paths.map(({ path, sign: tone }, index) => (
              <path key={index} d={path} className={drawingStyles.curve} {...toneOf(tone)} />
            ))}
          </>
        }
      >
        {places.map(({ x: stop, value: height }) => (
          <Dot key={stop} frame={frame} x={stop} y={height} look="open" />
        ))}
        <Dot frame={frame} x={at} y={formula(at)[0]} look="held" />
      </Beside>
      <Now text={said} sign={place ? 0 : sign} isLive={isMine} />
      <Figures
        items={[
          { value: writeChoice(exact), widest: writeChoice(frame.to), name: choice.name },
          {
            value: writeResult(formula(exact)[0]),
            widest: writeResult(frame.top),
            name: result.name,
          },
        ]}
      />
    </Scene>
  );
}
