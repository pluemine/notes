'use client';

import { useState, type ReactNode } from 'react';
import type { Sign } from '@/plot/signs';
import { toneOf } from '../plot/plot';
import styles from './parts.module.css';

/** From here on, as a share of the way, the words tell what it comes to. */
export const arrival = 0.72;

/** What stands in the place of a number when there is none. */
export const noEnd = 'No end';

/** The same sentence with other numbers in it. */
const patternOf = (text: string) => text.replace(/[−\d.]+/g, '#');

/**
 * One sentence on what the drawing shows now. A new sentence comes up as the old one leaves, and a
 * number in it changes in place.
 */
export function Now({
  text,
  sign = 0,
  isLive,
}: {
  text: string;
  sign?: Sign;
  /** The visitor is moving things, so a screen reader reads what changes. */
  isLive: boolean;
}) {
  const [shown, setShown] = useState({ text, count: 0, left: '' });
  if (shown.text !== text) {
    const isSame = patternOf(shown.text) === patternOf(text);
    setShown(isSame ? { ...shown, text } : { text, count: shown.count + 1, left: shown.text });
  }
  return (
    <div className={styles.now} {...toneOf(sign)}>
      <i />
      <p aria-live={isLive ? 'polite' : 'off'}>
        {shown.left !== '' && (
          <span key={`${shown.count} left`} className={styles.left} aria-hidden="true">
            {shown.left}
          </span>
        )}
        <span key={shown.count} className={shown.count > 0 ? styles.come : undefined}>
          {text}
        </span>
      </p>
    </div>
  );
}

/**
 * The numbers that belong to what is shown. They change while they are read, so their places are
 * fixed: a column is as wide as its widest value, and a minus stands outside, before the digits.
 */
export function Figures({
  items,
}: {
  items: {
    value: string;
    name: ReactNode;
    /** The longest value that the column has to hold. */
    widest?: string;
    /** The line in the drawing that shows it, when there is more than one. */
    line?: 'first' | 'second' | 'third' | 'rest' | undefined;
  }[];
}) {
  return (
    <dl className={styles.figures}>
      {items.map(({ value, name, widest = value, line }, index) => (
        <div key={index}>
          <dt data-line={line}>{name}</dt>
          <dd data-widest={widest.replace('−', '')}>
            {value.startsWith('−') && <span>−</span>}
            {value.replace('−', '')}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A few choices, of which one is on. */
export function Choices({
  label,
  names,
  chosen,
  onChoose,
}: {
  label: string;
  names: ReactNode[];
  chosen: number;
  onChoose: (index: number) => void;
}) {
  return (
    <div className={styles.choices} role="group" aria-label={label}>
      {names.map((name, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={index === chosen}
          onClick={() => {
            onChoose(index);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

/** The steps are whole numbers, so the handle can stand exactly on both ends. */
const steps = 400;

/** A handle on a line, for one value between two others. */
export function Slider({
  label,
  value,
  text,
  from,
  to,
  onChange,
}: {
  label: string;
  value: number;
  /** The value as it is said. */
  text: string;
  from: number;
  to: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className={styles.slider}>
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={steps}
        value={((value - from) / (to - from)) * steps}
        aria-valuetext={text}
        onChange={(event) => {
          const share = event.target.valueAsNumber / steps;
          onChange(share === 1 ? to : from + (to - from) * share);
        }}
      />
    </label>
  );
}
