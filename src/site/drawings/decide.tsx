'use client';

import { Check, Minus } from 'lucide';
import { useState, type ReactNode } from 'react';
import type { DrawingOf } from '@/content/chapter';
import { Icon } from '@/ui/icon/icon';
import styles from './decide.module.css';
import { Choices } from './parts';
import { Scene } from './scene';

/** Questions are asked from the top, and the first yes names the way to take. */
export function Decide({
  drawing: { ways, examples },
  names,
  says,
}: {
  drawing: DrawingOf<'decide'>;
  names: ReactNode[];
  /** How the way begins for each example. */
  says: ReactNode[];
}) {
  const [chosen, setChosen] = useState(0);
  const { takes } = examples[chosen] ?? examples[0];
  const stop = ways.findIndex(({ way }) => way === takes);

  return (
    <Scene
      actions={<Choices label="Integral" names={names} chosen={chosen} onChoose={setChosen} />}
    >
      {/* A new example asks its questions from the start. */}
      <div key={chosen} aria-live="polite" style={{ '--stop': stop }}>
        <p className={styles.asked}>{names[chosen]}</p>
        <ol className={styles.ways}>
          {ways.map(({ ask, way }, index) => (
            <li
              key={way}
              data-answer={index < stop ? 'no' : index === stop ? 'yes' : undefined}
              style={{ '--index': index }}
            >
              <i>
                {index < stop && <Icon node={Minus} size={14} />}
                {index === stop && <Icon node={Check} size={14} />}
              </i>
              <span>{ask}</span>
              <b>{way}</b>
            </li>
          ))}
        </ol>
        <p className={styles.says}>{says[chosen]}</p>
      </div>
    </Scene>
  );
}
