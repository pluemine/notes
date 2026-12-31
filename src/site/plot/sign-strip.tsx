import type { Order, Sign, Signs } from '@/plot/signs';
import { acrossIn, type Frame } from './frame';
import { formatNumber } from './numbers';
import { toneOf } from './plot';
import styles from './sign-strip.module.css';

/** The height itself has no strip. */
type Derivative = Exclude<Order, 0>;

const words: Record<Derivative, Record<Sign, string>> = {
  1: { 1: 'rises', 0: 'level', [-1]: 'falls' },
  2: { 1: 'bends up', 0: 'straight', [-1]: 'bends down' },
};
const marks: Record<Sign, string> = { 1: '+', 0: '0', [-1]: '−' };

/** The signs of a derivative under a plot, each stretch below its part of the curve. */
export function SignStrip({
  frame,
  signs: { parts, stops },
  order,
  at,
}: {
  frame: Frame;
  signs: Signs;
  order: Derivative;
  /** Where the point is, so that its stretch stands out. */
  at?: number | undefined;
}) {
  return (
    <div className={styles.strip}>
      <ul>
        {parts.map(({ from, to, sign }) => (
          <li
            key={from}
            data-here={at === undefined || (at >= from && at <= to)}
            {...toneOf(sign)}
            style={{ width: `${(acrossIn(frame, to) - acrossIn(frame, from)).toFixed(3)}%` }}
          >
            <b>{marks[sign]}</b>
            <span>{words[order][sign]}</span>
          </li>
        ))}
      </ul>
      <div className={styles.stops}>
        {stops.map(({ x }) => (
          <span key={x} style={{ left: `${acrossIn(frame, x).toFixed(3)}%` }}>
            {formatNumber(x)}
          </span>
        ))}
      </div>
    </div>
  );
}
