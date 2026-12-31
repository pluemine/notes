'use client';

import { ArrowRight, Check, X } from 'lucide';
import { useState, type ReactNode } from 'react';
import { Button } from '@/ui/button/button';
import { Icon } from '@/ui/icon/icon';
import { Scene } from '../drawings/scene';
import styles from './practice.module.css';

interface ShownQuestion {
  level: string;
  ask: ReactNode;
  picture: ReactNode;
  options: { text: ReactNode; isRight: boolean; says: ReactNode }[];
  steps: ReactNode[];
  graph: ReactNode;
  isGraphGiven: boolean;
  /** Where it is explained. It would give the way away, so it waits for an answer. */
  source: ReactNode;
}

interface Answer {
  /** The option that was chosen last. */
  chosen?: number | undefined;
  /** How many steps are open. */
  open: number;
}

interface Progress {
  current: number;
  answers: Record<number, Answer>;
}

const none: Answer = { open: 0 };

/** What was answered at each place, until the site is closed or loaded again. */
const kept = new Map<string, Progress>();

/** One question at a time. What was answered stays when the visitor comes back to it. */
export function Questions({
  place,
  questions,
}: {
  /** The address of these questions. */
  place: string;
  questions: ShownQuestion[];
}) {
  const [progress, setProgress] = useState<Progress>(
    () => kept.get(place) ?? { current: 0, answers: {} },
  );
  const { current, answers } = progress;
  const question = questions[current];
  if (!question) return null;

  const { chosen, open } = answers[current] ?? none;
  const keep = (next: Progress) => {
    kept.set(place, next);
    setProgress(next);
  };
  const show = (index: number) => {
    keep({ current: index, answers });
  };
  const change = (answer: Partial<Answer>) => {
    keep({ current, answers: { ...answers, [current]: { chosen, open, ...answer } } });
  };
  const option = chosen === undefined ? undefined : question.options[chosen];
  const isSolved = open === question.steps.length;
  const isRight = (index: number) => {
    const answer = answers[index]?.chosen;
    return answer !== undefined && questions[index]?.options[answer]?.isRight === true;
  };

  return (
    <Scene
      actionsFirst
      actions={
        <ol className={styles.numbers} aria-label="Questions">
          {questions.map(({ level }, index) => (
            <li key={index}>
              <button
                type="button"
                aria-label={`Question ${index + 1}, ${level}${isRight(index) ? ', answered' : ''}`}
                aria-current={index === current ? 'step' : undefined}
                data-right={isRight(index)}
                onClick={() => {
                  show(index);
                }}
              >
                {isRight(index) ? <Icon node={Check} size={18} /> : index + 1}
              </button>
            </li>
          ))}
        </ol>
      }
    >
      <div key={current} className={styles.question}>
        <p className={styles.level}>
          <span>{`Question ${current + 1} of ${questions.length}`}</span>
          <span>{question.level}</span>
        </p>
        <h3>{question.ask}</h3>
        {question.picture}
        {question.isGraphGiven && question.graph}
        <ul className={styles.options}>
          {question.options.map(({ text, isRight: right }, index) => {
            const isChosen = index === chosen;
            return (
              <li key={index}>
                <button
                  type="button"
                  aria-pressed={isChosen}
                  data-result={isChosen ? (right ? 'right' : 'wrong') : undefined}
                  onClick={() => {
                    change({ chosen: index });
                  }}
                >
                  <span className={styles.mark}>
                    {isChosen && <Icon node={right ? Check : X} size={16} />}
                  </span>
                  <span>{text}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={styles.says} role="status">
          {option?.says}
        </p>
        <ol className={styles.steps} aria-label="Steps to the answer" aria-live="polite">
          {question.steps.slice(0, open).map((step, index) => (
            <li key={index}>
              <b>{index + 1}</b>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        {isSolved && !question.isGraphGiven && question.graph}
        {(option ?? isSolved) && question.source && (
          <div className={styles.source}>{question.source}</div>
        )}
        <div className={styles.buttons}>
          {!isSolved && (
            <Button
              look="outlined"
              onClick={() => {
                change({ open: open + 1 });
              }}
            >
              {open === 0 ? 'Show the first step' : 'Show the next step'}
            </Button>
          )}
          {current < questions.length - 1 && (
            <Button
              onClick={() => {
                show(current + 1);
                scrollTo({ top: 0 });
              }}
            >
              Next question
              <Icon node={ArrowRight} size={18} />
            </Button>
          )}
        </div>
      </div>
    </Scene>
  );
}
