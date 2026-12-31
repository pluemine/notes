import { z } from 'zod';

/** The piece of the plane that a drawing shows. */
export const frame = { from: z.number(), to: z.number(), bottom: z.number(), top: z.number() };

type Frame = z.infer<z.ZodObject<typeof frame>>;

/** Adds the check that a frame has its ends the right way round. */
export const inOrder = <Schema extends z.ZodType<Frame>>(schema: Schema) =>
  schema
    .refine(({ from, to }) => from < to, { path: ['to'], error: 'Must be more than "from"' })
    .refine(({ bottom, top }) => bottom < top, {
      path: ['top'],
      error: 'Must be more than "bottom"',
    });
