import { z } from 'zod';
import { frame, inOrder } from './frame';
import { formula, text } from './text';

/** The definition of a figure: a shape whose sizes depend on x, so it changes as x moves. */

/** A number, or a formula of x. */
const size = z.union([z.number(), formula]);
const place = z.tuple([size, size]);

/** Blue, the colour of the text, and red. A size keeps its colour in the figure and in its graph. */
export const line = z.enum(['first', 'second', 'third']);

const look = z.enum(['line', 'faint', 'dashed', 'filled']).optional();

const piece = z.union([
  /** A line through places. A closed one goes back to the first. */
  z.strictObject({
    points: z.array(place).min(2),
    isClosed: z.literal(true).optional(),
    look,
  }),
  /** An arrow, such as a speed or a force, with its length in the steps of the frame. */
  z.strictObject({ arrow: z.tuple([place, place]), line }),
  /** The way that a place has gone since an x, with a dot at every step of the same size. */
  z.strictObject({ trail: place, since: z.number(), every: z.number().positive() }),
  /** A circle, or the part of it between two angles in degrees. */
  z.strictObject({
    center: place,
    radius: size,
    from: size.optional(),
    to: size.optional(),
    look,
  }),
  /** A round solid that stands on its base. A cone with a height below zero stands on its tip. */
  z.strictObject({
    solid: z.enum(['cylinder', 'cone']),
    /** The middle of the base. */
    base: place,
    radius: size,
    height: size,
    /** A cylinder without a lid, so its inside shows. */
    isOpen: z.literal(true).optional(),
    look: z.enum(['filled', 'faint']).optional(),
  }),
]);

/** Words beside a place, with a size that is worked out when there is one: `r = 2 cm`. */
const label = z.strictObject({
  at: place,
  side: z.enum(['above', 'below', 'left', 'right', 'middle']),
  text: text.optional(),
  value: size.optional(),
  unit: text.optional(),
  /** How exact the size is. One decimal is written unless this says another number. */
  decimals: z.int().min(0).max(2).optional(),
});

export const figureSchema = inOrder(
  z.strictObject({
    /** One step of its frame is as long across as it is up. */
    ...frame,
    /** Drawn in this order, so a later piece covers an earlier one. */
    pieces: z.array(piece).min(1),
    labels: z.array(label),
  }),
);

export type Figure = z.infer<typeof figureSchema>;
export type Piece = Figure['pieces'][number];
