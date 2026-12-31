import type { ReactNode } from 'react';
import styles from './scene.module.css';

/** The two halves of a drawing: what is seen, and what the visitor can do. */
export function Scene({
  children,
  actions,
  actionsFirst = false,
}: {
  children: ReactNode;
  actions: ReactNode;
  /** The visitor chooses first, and then sees. It matters where the halves stand in one column. */
  actionsFirst?: boolean;
}) {
  const shown = <div className={styles.shown}>{children}</div>;
  return (
    <>
      {!actionsFirst && shown}
      <div className={styles.actions}>{actions}</div>
      {actionsFirst && shown}
    </>
  );
}
