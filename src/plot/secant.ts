import type { Formula } from './formula';

/** How near a place is come to, as a share of the distance at the start. */
const nearest = 1e-3;

/** How far away a point still is after a share of its way. It never arrives. */
export const distanceAt = (reach: number, way: number) => reach * (1 - (1 - nearest) * way);

/** The slope of the straight line through two places of a curve. */
export const slopeBetween = (formula: Formula, from: number, to: number) =>
  (formula(to)[0] - formula(from)[0]) / (to - from);
