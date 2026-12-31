import type { ReactNode } from 'react';
import type { Part } from '@/content/chapter';
import { enter, revealGroup } from '@/ui/reveal/enter';
import { Words } from '@/ui/words/words';
import { MathText, RichText } from '../math/math-text';
import styles from './part-frame.module.css';

/** Every part of a chapter: what it says at the left, and what it shows at the right. */
export function PartFrame({
  id,
  title,
  text,
  facts = [],
  hint,
  children,
}: {
  id: string;
  title: string;
  text: string;
  facts?: Part['facts'];
  /** What the visitor can do with the drawing. */
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.part} tabIndex={-1}>
      <div className={styles.columns}>
        <div className={styles.words} {...revealGroup}>
          <h2 id={`${id}-title`}>
            <Words text={title} />
          </h2>
          <p {...enter('rise', 160)}>
            <RichText text={text} />
          </p>
          {facts.length > 0 && (
            <ul className={styles.facts}>
              {facts.map((fact, index) => (
                <li key={fact.means} {...enter('rise', 240 + index * 50)}>
                  {'math' in fact ? <MathText math={fact.math} /> : <span>{fact.name}</span>}
                  <span>
                    <RichText text={fact.means} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {hint && (
            <p className={styles.hint} {...enter('rise', 420)}>
              {hint}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
