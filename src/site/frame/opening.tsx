import { enter, revealGroup } from '@/ui/reveal/enter';
import { Words } from '@/ui/words/words';
import styles from './opening.module.css';

/** The title of a page and one line about it, in the middle. */
export function Opening({ title, text }: { title: string; text: string }) {
  return (
    <div className={styles.opening} {...revealGroup}>
      <h1>
        <Words text={title} />
      </h1>
      <p {...enter('rise', 360)}>{text}</p>
    </div>
  );
}
