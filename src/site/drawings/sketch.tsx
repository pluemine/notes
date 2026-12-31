'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { readFormula } from '@/plot/formula';
import { signsOf } from '@/plot/signs';
import { acrossIn, downIn, pathOf } from '../plot/frame';
import { formatNumber } from '../plot/numbers';
import { Dot, Plot } from '../plot/plot';
import { SignStrip } from '../plot/sign-strip';
import styles from './drawing.module.css';
import { Choices, Now } from './parts';
import { Scene } from './scene';

const steps = [
  { id: 'domain', name: 'Where it exists' },
  { id: 'crossings', name: 'Where it meets the axes' },
  { id: 'asymptotes', name: 'Which lines it comes close to' },
  { id: 'slope', name: 'Where it rises and falls' },
  { id: 'bend', name: 'How it bends' },
  { id: 'curve', name: 'Draw it' },
] as const;

/** A graph that is put together from its clues, one step at a time. */
export function Sketch({
  drawing: { curves },
  formulas,
}: {
  drawing: DrawingOf<'sketch'>;
  formulas: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const [step, setStep] = useState(0);
  const [isMine, setIsMine] = useState(false);
  const { curve: frame, upright, level, crossings, says } = curves[chosen] ?? curves[0];
  const { formula, slope, bend, path } = useMemo(() => {
    const read = readFormula(frame.formula);
    return {
      formula: read,
      slope: signsOf(read, 1, frame.from, frame.to),
      bend: signsOf(read, 2, frame.from, frame.to),
      path: pathOf(read, frame),
    };
  }, [frame]);

  const isOn = (id: (typeof steps)[number]['id']) => ({
    'data-on': steps.findIndex((item) => item.id === id) <= step,
  });
  const turns = slope.stops.filter(
    ({ cause, before, after }) => cause !== 'gap' && before !== after,
  );
  const changes = bend.stops.filter(
    ({ cause, before, after }) => cause !== 'gap' && before !== after,
  );
  const pointAt = (x: number) => ({ x, y: formula(x)[0] });

  return (
    <Scene
      actions={
        <>
          <Choices
            label="Formula"
            names={curves.map(({ name }) => name)}
            chosen={chosen}
            onChoose={(index) => {
              setChosen(index);
              setStep(0);
              setIsMine(true);
            }}
          />
          <ol className={styles.steps}>
            {steps.map(({ id, name }, index) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={index === step ? 'step' : undefined}
                  {...isOn(id)}
                  onClick={() => {
                    setStep(index);
                    setIsMine(true);
                  }}
                >
                  <span>{name}</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      }
    >
      <div className={styles.formula}>{formulas[chosen]}</div>
      <Plot
        key={chosen}
        frame={frame}
        lines={
          <>
            <g className={styles.step} {...isOn('domain')}>
              {upright.map((x) => (
                <line
                  key={x}
                  className={styles.asymptote}
                  x1={acrossIn(frame, x)}
                  x2={acrossIn(frame, x)}
                  y1={0}
                  y2={100}
                />
              ))}
            </g>
            <g className={styles.step} {...isOn('asymptotes')}>
              {level.map((y) => (
                <line
                  key={y}
                  className={styles.asymptote}
                  x1={0}
                  x2={100}
                  y1={downIn(frame, y)}
                  y2={downIn(frame, y)}
                />
              ))}
            </g>
          </>
        }
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className={`${styles.over} ${styles.drawn}`}
          {...isOn('curve')}
        >
          <path d={path} className={styles.curve} />
        </svg>
        <div className={styles.step} {...isOn('crossings')}>
          {crossings.map((x) => (
            <Dot key={x} frame={frame} {...pointAt(x)} />
          ))}
        </div>
        <div className={styles.step} {...isOn('slope')}>
          {turns.map(({ x, before }) => {
            const point = pointAt(x);
            const name = `${before > 0 ? 'Peak' : 'Valley'} (${formatNumber(x)}, ${formatNumber(point.y)})`;
            return <Dot key={x} frame={frame} {...point} name={name} isBelow={before < 0} />;
          })}
        </div>
        <div className={styles.step} {...isOn('bend')}>
          {changes.map(({ x }) => (
            <Dot key={x} frame={frame} {...pointAt(x)} look="open" />
          ))}
        </div>
      </Plot>
      <div className={styles.step} {...isOn('slope')}>
        <SignStrip frame={frame} signs={slope} order={1} />
      </div>
      <div className={styles.step} {...isOn('bend')}>
        <SignStrip frame={frame} signs={bend} order={2} />
      </div>
      <Now text={says[steps[step]?.id ?? 'domain']} isLive={isMine} />
    </Scene>
  );
}
