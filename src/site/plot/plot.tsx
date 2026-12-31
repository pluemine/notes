import type { ComponentProps, ReactNode } from 'react';
import type { Sign } from '@/plot/signs';
import { classNames } from '@/ui/class-names';
import { acrossIn, downIn, type Frame } from './frame';
import styles from './plot.module.css';

const tones = { [-1]: 'below', 0: 'none', 1: 'above' } as const;

/** Colours an element by a sign, as `--tone`. */
export const toneOf = (sign: Sign) => ({ 'data-tone': tones[sign] });

/**
 * A graph with its two axes. The lines are stretched to the size of the plot, and everything with
 * a shape of its own, such as a dot or a name, is laid over them and keeps its shape.
 */
export function Plot({
  frame,
  lines,
  children,
  className,
  ...props
}: ComponentProps<'div'> & { frame: Frame; lines: ReactNode }) {
  const [axisX, axisY] = [acrossIn(frame, 0), downIn(frame, 0)];
  return (
    <div className={classNames(styles.plot, className)} {...props}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g className={styles.axes}>
          {axisY >= 0 && axisY <= 100 && <line x1={0} x2={100} y1={axisY} y2={axisY} />}
          {axisX >= 0 && axisX <= 100 && <line x1={axisX} x2={axisX} y1={0} y2={100} />}
        </g>
        {lines}
      </svg>
      {children}
    </div>
  );
}

/** A dotted line down from a place on the curve, or across the whole plot. */
export function Guide({
  frame,
  x,
  y,
  foot,
}: {
  frame: Frame;
  x?: number;
  y?: number;
  /** Where an upright one ends, when that is above the bottom of the frame. */
  foot?: number;
}) {
  const across =
    x === undefined ? { x1: 0, x2: 100 } : { x1: acrossIn(frame, x), x2: acrossIn(frame, x) };
  const down =
    y === undefined
      ? { y1: 0, y2: 100 }
      : {
          y1: downIn(frame, y),
          y2: x === undefined ? downIn(frame, y) : foot === undefined ? 100 : downIn(frame, foot),
        };
  return <line className={styles.guide} {...across} {...down} />;
}

/** How near a side, as a share of the width, a name begins to lean away from it. */
const margin = 12;

/** How much of a name stands before its dot: half of it, less near the left side, more near the right. */
const leanAt = (across: number) =>
  50 *
  (Math.min(1, Math.max(0, across / margin)) +
    Math.max(0, Math.min(1, (across - 100 + margin) / margin)));

/** A dot on the plot, with a name beside it when it has one. */
export function Dot({
  frame,
  x,
  y,
  name,
  isBelow = false,
  look = 'plain',
  sign = 0,
}: {
  frame: Frame;
  x: number;
  y: number;
  name?: string | undefined;
  /** Puts the name under the dot. */
  isBelow?: boolean;
  look?: 'plain' | 'open' | 'held';
  sign?: Sign;
}) {
  const across = acrossIn(frame, x);
  return (
    <div
      className={styles.layer}
      style={{ transform: `translate(${across.toFixed(3)}%, ${downIn(frame, y).toFixed(3)}%)` }}
    >
      <i className={styles.dot} data-look={look} {...toneOf(sign)}>
        {name && (
          <span
            className={classNames(isBelow && styles.below)}
            style={{ translate: `${-leanAt(across)}%` }}
          >
            {name}
          </span>
        )}
      </i>
    </div>
  );
}
