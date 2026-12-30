import type { FieldColor } from '@/content/schema';

/** Gives an element the colour of a field, as `--field`. */
export const colorOf = (color: FieldColor) => ({ '--field': `var(--color-${color})` });
