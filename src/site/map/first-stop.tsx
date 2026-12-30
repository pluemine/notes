import { enter, revealGroup } from '@/ui/reveal/enter';
import styles from './first-stop.module.css';
import { Rail } from './rail';

/** The map before there is a subject: one line with an open stop, and what it waits for. */
export function FirstStop({ text }: { text: string }) {
  return (
    <div className={styles.start} {...revealGroup}>
      <Rail className={styles.rail} style={{ '--field': 'var(--color-ink-muted)' }} />
      <i className={styles.stop} aria-hidden="true" />
      <p {...enter('fade', 600)}>{text}</p>
    </div>
  );
}
