import type { Question } from '@/content/chapter';
import { readFigure } from '@/plot/figure';
import { Figure } from '../plot/figure';
import styles from './practice.module.css';

/** A shape that a question is about, with its sizes named. */
export function Picture({ picture: { figure, x } }: { picture: NonNullable<Question['picture']> }) {
  return <Figure figure={figure} drawn={readFigure(figure)(x)} className={styles.picture} />;
}
