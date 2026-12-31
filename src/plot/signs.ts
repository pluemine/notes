import type { Formula } from './formula';

export type Sign = -1 | 0 | 1;

/** Which derivative is looked at: the slope is the first and the bend the second. */
export type Order = 1 | 2;

/** A place where the sign can change, because the derivative is zero, or is missing. */
export interface Stop {
  x: number;
  /** In a gap the formula itself has no value. */
  cause: 'zero' | 'missing' | 'gap';
  before: Sign;
  after: Sign;
}

export interface Signs {
  /** The stretches between the stops, each with one sign. */
  parts: { from: number; to: number; sign: Sign }[];
  stops: Stop[];
}

const steps = 100;
const nothing = 1e-9;

const signOf = (value: number): Sign => (Math.abs(value) < nothing ? 0 : value > 0 ? 1 : -1);

/** Halves the stretch until only the place where the sign changes is left. */
function narrow(sign: (x: number) => Sign, from: number, to: number): number {
  const first = sign(from);
  let [low, high] = [from, to];
  for (let round = 0; round < 50; round += 1) {
    const middle = (low + high) / 2;
    if (sign(middle) === first) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * Finds where a derivative is above and below zero. It looks at every hundredth, so a place where
 * the derivative only touches zero must be such a number, and two stops must not be closer.
 */
export function signsOf(formula: Formula, order: Order, from: number, to: number): Signs {
  const at = (x: number) => formula(x)[order];
  const sign = (x: number) => signOf(at(x));
  const causeAt = (x: number): Stop['cause'] | undefined => {
    if (!Number.isFinite(formula(x)[0])) return 'gap';
    if (!Number.isFinite(at(x))) return 'missing';
    return sign(x) === 0 ? 'zero' : undefined;
  };

  const found: { x: number; cause: Stop['cause'] }[] = [];
  const first = Math.ceil(from * steps);
  const last = Math.floor(to * steps);
  for (let step = first; step <= last; step += 1) {
    const x = step / steps;
    const cause = causeAt(x);
    if (cause) {
      found.push({ x, cause });
      continue;
    }
    const next = (step + 1) / steps;
    if (step < last && !causeAt(next) && sign(x) !== sign(next)) {
      found.push({ x: narrow(sign, x, next), cause: 'zero' });
    }
  }

  // A derivative that is zero everywhere, such as the bend of a straight line, has no stops.
  const isFlat = found.length > steps / 2 && found.length > (last - first) / 2;
  const inside = isFlat ? [] : found.filter(({ x }) => x > from && x < to);
  const edges = [from, ...inside.map(({ x }) => x), to];
  const parts = edges.slice(1).map((end, index) => {
    const start = edges[index] ?? from;
    return { from: start, to: end, sign: sign((start + end) / 2) };
  });
  return {
    parts,
    stops: inside.map(({ x, cause }, index) => ({
      x,
      cause,
      before: parts[index]?.sign ?? 0,
      after: parts[index + 1]?.sign ?? 0,
    })),
  };
}
