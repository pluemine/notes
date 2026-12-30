import type { CSSProperties } from 'react';
import { classNames } from '@/ui/class-names';
import styles from './rail.module.css';

/** The line that stops stand on, in the colour `--field`. */
export function Rail({
  className,
  style,
}: {
  className?: string | undefined;
  style: CSSProperties;
}) {
  return <div aria-hidden="true" className={classNames(styles.rail, className)} style={style} />;
}
