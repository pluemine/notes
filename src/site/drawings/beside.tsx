import type { ComponentProps, ReactNode, RefObject } from 'react';
import { classNames } from '@/ui/class-names';
import { Figure } from '../plot/figure';
import { Plot } from '../plot/plot';
import styles from './beside.module.css';
import drawingStyles from './drawing.module.css';

/** A shape beside the curve that belongs to it, with a name for each direction of the curve. */
export function Beside({
  stage,
  shape,
  up,
  across,
  children,
  ...plot
}: Omit<ComponentProps<typeof Plot>, 'className'> & {
  stage: RefObject<HTMLDivElement | null>;
  shape: ComponentProps<typeof Figure>;
  up: string;
  across: string;
  children: ReactNode;
}) {
  return (
    <div ref={stage} className={styles.stage}>
      <div className={styles.both}>
        <Figure {...shape} />
        <Plot className={classNames(styles.plot, drawingStyles.canDrag)} {...plot}>
          <span className={styles.up}>{up}</span>
          <span className={styles.across}>{across}</span>
          {children}
        </Plot>
      </div>
    </div>
  );
}
