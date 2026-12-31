import { z } from 'zod';
import { figureSchema, line } from './figure';
import { frame, inOrder } from './frame';
import { formula, id, text } from './text';

/** The definition of a chapter: parts that each explain one thing with a drawing, then practice. */

/** A formula and the piece of the plane it is shown in. */
const curve = inOrder(
  z.strictObject({
    /** What is worked out, such as `x^3 - 3*x`. */
    formula,
    /** The same as it is written on the page, such as `f(x) = x^3 - 3x`. */
    math: text,
    ...frame,
  }),
);

const atLeastOne = <Item extends z.ZodType>(item: Item) => z.tuple([item], item);

const drawing = z.discriminatedUnion('kind', [
  /** Two points come closer to a place, one from each side, and their heights are compared. */
  z.strictObject({
    kind: z.literal('near'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          /** The curve on each side of the place. */
          left: formula,
          right: formula,
          at: z.number(),
          /** The height at the place itself. It is left out when there is none. */
          value: z.number().optional(),
          /** The height that both sides come to. It is left out when there is none. */
          limit: z.number().optional(),
          /** How far away both points start. */
          reach: z.number().positive(),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** A line through two places of a curve, while one of them comes closer to the other. */
  z.strictObject({
    kind: z.literal('secant'),
    /** A second line comes from the left. */
    isBothSides: z.literal(true).optional(),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        /** The place that stays. */
        at: z.number(),
        reach: z.number().positive(),
        says: z.strictObject({ way: text, end: text }),
      }),
    ),
  }),
  /** A point moves along a curve, and its slope draws a curve of its own. */
  z.strictObject({
    kind: z.literal('slopes'),
    curves: atLeastOne(z.strictObject({ name: text, curve, start: z.number() })),
  }),
  /** A point moves along a curve, and the sign of the slope or the bend is told below it. */
  z.strictObject({
    kind: z.literal('trace'),
    shows: z.enum(['slope', 'bend']),
    curves: atLeastOne(z.strictObject({ name: text, curve, start: z.number() })),
  }),
  /** Two ends that move, and the highest and lowest places between them. */
  z.strictObject({
    kind: z.literal('range'),
    curve,
    start: z.tuple([z.number(), z.number()]),
  }),
  /** A point moves along a curve that comes closer and closer to a straight line. */
  z.strictObject({
    kind: z.literal('approach'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        /** An upright line at an x, or the formula of any other line. */
        line: z.union([z.strictObject({ x: z.number() }), z.strictObject({ formula })]),
        /** Where the point starts, and the end where it is close to the line. */
        start: z.number(),
        end: z.number(),
        says: text,
      }),
    ),
  }),
  /** A shape and the curve of what it gives, both of them for the same x. */
  z.strictObject({
    kind: z.literal('choice'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        start: z.number(),
        /** What is chosen, and what comes of it, each with a unit such as `m`. */
        choice: z.strictObject({ name: text, unit: text.optional() }),
        result: z.strictObject({ name: text, unit: text.optional() }),
        wants: z.enum(['most', 'least']),
        /** The curve goes on past the frame, so its ends are no choices of their own. */
        isEndless: z.literal(true).optional(),
        figure: figureSchema,
        /** What there is to see at the best choice. */
        best: text,
      }),
    ),
  }),
  /** A shape that changes with time, and the curve of one of its sizes. For both, x is the time. */
  z.strictObject({
    kind: z.literal('motion'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        /** The unit of the time, such as `s`. */
        time: text,
        /** The size whose rate is looked for. */
        asked: z.strictObject({ name: text, unit: text }),
        figure: figureSchema,
        /** The time that a question would ask about, and what there is to see then. */
        moment: z.strictObject({ at: z.number(), says: text }),
      }),
    ),
  }),
  /** A thing that moves, and up to three of its sizes over the same time, which starts at 0. */
  z.strictObject({
    kind: z.literal('course'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        math: text,
        /** What goes on evenly from 0. It can be a distance too, with a name of its own. */
        time: z.strictObject({
          name: text.default('Time'),
          to: z.number().positive(),
          unit: text,
        }),
        /** Drawn for the time as x. */
        figure: figureSchema,
        rows: z
          .array(
            z
              .strictObject({
                name: text,
                unit: text,
                formula,
                bottom: z.number(),
                top: z.number(),
                line: line.default('second'),
              })
              .refine(({ bottom, top }) => bottom < top, {
                path: ['top'],
                error: 'Must be more than "bottom"',
              }),
          )
          .min(1)
          .max(3),
        /** Each row is the slope of the one above it: shown as a tangent above, or an area below. */
        shows: z.enum(['slope', 'area']).optional(),
        /** What there is to see, each until a time. The last one goes on to the end. */
        says: z
          .array(z.strictObject({ until: z.number().optional(), text }))
          .refine((says) => says.length > 0 && says.at(-1)?.until === undefined, {
            error: 'The last one must go on to the end',
          }),
        /** Times when the motion holds still for a sentence of their own. */
        moments: z.array(z.strictObject({ at: z.number(), says: text })).default([]),
      }),
    ),
  }),
  /** Two sizes that pull against each other as x comes closer to a place, and what is made of them. */
  z.strictObject({
    kind: z.literal('limit'),
    /** How the two sizes meet: one over, times, minus or to the power of the other. */
    shows: z.enum(['over', 'times', 'minus', 'power']),
    /** The tangents at the place that is zoomed in on. */
    hasTangents: z.literal(true).optional(),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          first: formula,
          second: formula,
          ...frame,
          /** Where x starts, and the end where it is close to the place. */
          start: z.number(),
          end: z.number(),
          /**
           * The frame is the one at the start. It shrinks or grows around this place together with
           * the distance of x from it.
           */
          zoomsAt: z.number().optional(),
          /** What comes of it. It is left out when that grows without end. */
          limit: z.number().optional(),
          /** What there is to see on the way, and what it comes to. */
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The area under a curve grows, and the curve of that area is drawn with it. */
  z.strictObject({
    kind: z.literal('area'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        /** The area from the start to x. */
        area: formula,
        start: z.number(),
      }),
    ),
  }),
  /** An area in x turns into the same area in u, strip by strip. */
  z.strictObject({
    kind: z.literal('swap'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          /** The height over x, what is called u, which only grows, and the height over u. */
          before: formula,
          inside: formula,
          after: formula,
          /** The ends of the area, as places of x. */
          start: z.number(),
          end: z.number(),
          /** One frame for both. */
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The curve of u over v cuts a rectangle into two areas, and one is known from the other. */
  z.strictObject({
    kind: z.literal('trade'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          /** The sizes u and v. Both only grow, and one of them starts at zero. */
          first: formula,
          second: formula,
          start: z.number(),
          end: z.number(),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** A curve that is the sum of simpler ones. */
  z.strictObject({
    kind: z.literal('split'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          whole: formula,
          pieces: z.array(z.strictObject({ name: text, formula })).min(2),
          /** The ends of the area that is measured. */
          over: z.tuple([z.number(), z.number()]),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The area between two curves is collected strip by strip. */
  z.strictObject({
    kind: z.literal('between'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          /** The edge that is on top, and the other one. For a lying area: the right and the left. */
          first: formula,
          second: formula,
          /** The strips lie on their sides. In the formulas, x then stands for the height. */
          isLying: z.literal(true).optional(),
          /** The ends of the area. */
          over: z.tuple([z.number(), z.number()]),
          ...frame,
        }),
      ),
    ),
  }),
  /** A solid is cut into slices, and the curve of their areas is drawn beside it. */
  z.strictObject({
    kind: z.literal('slices'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        /** The area of the slice at x. */
        curve,
        /** Where the solid begins and ends. */
        over: z.tuple([z.number(), z.number()]),
        /** What x is, such as a height, and the unit of a length. */
        across: text,
        unit: text,
        figure: figureSchema,
        says: z.strictObject({ way: text, end: text }),
      }),
    ),
  }),
  /** An area turns about a line and becomes a solid. */
  z.strictObject({
    kind: z.literal('turn'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          /** The two edges of the area, as for the area between two curves. */
          first: formula,
          second: formula,
          isLying: z.literal(true).optional(),
          over: z.tuple([z.number(), z.number()]),
          /** The line that it turns about, upright at an x or level at a y. */
          axis: z.union([z.strictObject({ x: z.number() }), z.strictObject({ y: z.number() })]),
          /** Where the strip stands that is followed. */
          at: z.number(),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The length of a curve comes from straight pieces that get shorter. */
  z.strictObject({
    kind: z.literal('length'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          formula,
          over: z.tuple([z.number(), z.number()]),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The area under a curve that has no end, or that goes up along a wall. */
  z.strictObject({
    kind: z.literal('reach'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          formula,
          /** One place that moves away from its start, or two of them that go apart or together. */
          sides: z
            .array(
              z.strictObject({
                start: z.number(),
                /** The area between the start and x. Below the axis it is minus. */
                area: formula,
                /** The wall that it comes close to, or the side of the frame where it goes on. */
                end: z.number(),
                isWall: z.literal(true).optional(),
                /** What the area comes to. It is left out when there is no such number. */
                total: z.number().optional(),
              }),
            )
            .min(1)
            .max(2),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** The two areas under one over x to the power p, on both sides of x = 1. */
  inOrder(
    z.strictObject({
      kind: z.literal('powers'),
      math: text,
      ...frame,
      /** How far p goes, and where it starts. */
      over: z.tuple([z.number(), z.number()]),
      start: z.number(),
      /** The powers that can be chosen. */
      marks: z.array(z.number()).min(1),
    }),
  ),
  /** An endless area that is asked about, beside one that is known. */
  z.strictObject({
    kind: z.literal('compare'),
    curves: atLeastOne(
      inOrder(
        z.strictObject({
          name: text,
          math: text,
          asked: formula,
          known: formula,
          start: z.number(),
          /** The whole known area. It is left out when that has no end. */
          total: z.number().optional(),
          ...frame,
          says: z.strictObject({ way: text, end: text }),
        }),
      ),
    ),
  }),
  /** A shape that changes with x, and some sizes in it. */
  z.strictObject({
    kind: z.literal('shape'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        math: text,
        figure: figureSchema,
        /** What is moved, and how far. */
        moves: text,
        from: z.number(),
        to: z.number(),
        sizes: z
          .array(
            z.strictObject({
              name: text,
              value: formula,
              unit: text.optional(),
              decimals: z.int().min(0).max(3),
            }),
          )
          .min(1),
        says: text,
      }),
    ),
  }),
  /** Questions in an order, each with the way to take when its answer is yes. */
  z
    .strictObject({
      kind: z.literal('decide'),
      ways: z.array(z.strictObject({ ask: text, way: text })).min(2),
      /** Things to decide on, with the way that each one takes and how it begins. */
      examples: atLeastOne(z.strictObject({ name: text, takes: text, says: text })),
    })
    .refine(
      ({ ways, examples }) => examples.every(({ takes }) => ways.some(({ way }) => way === takes)),
      { path: ['examples'], error: 'Must take one of the ways' },
    ),
  /** A graph that is put together step by step. */
  z.strictObject({
    kind: z.literal('sketch'),
    curves: atLeastOne(
      z.strictObject({
        name: text,
        curve,
        /** The places on the x-axis where an upright asymptote stands. */
        upright: z.array(z.number()),
        /** The heights of the level asymptotes. */
        level: z.array(z.number()),
        /** Where the curve meets the axes. */
        crossings: z.array(z.number()),
        says: z.strictObject({
          domain: text,
          crossings: text,
          asymptotes: text,
          slope: text,
          bend: text,
          curve: text,
        }),
      }),
    ),
  }),
]);

/** Text may hold formulas between dollar signs, such as `The slope is $2x$.` */
const part = z.strictObject({
  id,
  title: text,
  /** Other names for the part. The search finds it by them. */
  terms: z.array(text).default([]),
  text,
  /** Short rules: a formula or a name, and what it means. */
  facts: z.array(
    z.union([
      z.strictObject({ math: text, means: text }),
      z.strictObject({ name: text, means: text }),
    ]),
  ),
  try: text,
  drawing,
});

const question = z.strictObject({
  level: z.enum(['Warm-up', 'Exam level']),
  /** The part that explains it, as `chapter/part`. It is told after the answer. */
  from: text.optional(),
  ask: text,
  /** A picture that belongs to the question, drawn for one x. */
  picture: z.strictObject({ figure: figureSchema, x: z.number() }).optional(),
  options: z
    .array(z.strictObject({ text, isRight: z.literal(true).optional(), says: text }))
    .min(2)
    .refine((options) => options.filter(({ isRight }) => isRight).length === 1, {
      error: 'Exactly one option must be right',
    }),
  /** The way to the answer, one step at a time. */
  steps: z.array(text).min(1),
  graph: z
    .strictObject({
      curve,
      /** Places on the curve that the answer names. */
      marks: z.array(z.number()),
      /** The ends of the area that is asked for. */
      area: z.tuple([z.number(), z.number()]).optional(),
      /** The lower edge of that area, when it is another curve. */
      floor: formula.optional(),
      /** The graph belongs to the question. Otherwise it is shown with the answer. */
      isGiven: z.literal(true).optional(),
    })
    .optional(),
});

const questions = z.array(question).min(1);

export const chapterSchema = z
  .strictObject({
    /** The name of its file without the number, and its address. */
    id,
    name: text,
    /** What the chapter answers. */
    question: text,
    parts: z.array(part).default([]),
    /** The questions after the parts. */
    practice: z.strictObject({ text, questions }).optional(),
    /** Questions about the whole subject, in sets that are done one at a time. */
    sets: z.array(z.strictObject({ id, name: text, text, questions })).default([]),
  })
  .superRefine(({ parts, sets }, context) => {
    if (parts.length + sets.length === 0) {
      context.addIssue({ code: 'custom', path: ['parts'], message: 'Needs a part or a set' });
    }
    const ids = ['practice', ...sets.map((item) => item.id), ...parts.map((item) => item.id)];
    sets.forEach((item, index) => {
      if (ids.indexOf(item.id) <= index) {
        const message = `"${item.id}" is used twice`;
        context.addIssue({ code: 'custom', path: ['sets', index, 'id'], message });
      }
    });
    parts.forEach((item, index) => {
      if (ids.indexOf(item.id) <= sets.length + index) {
        const message = `"${item.id}" is used twice`;
        context.addIssue({ code: 'custom', path: ['parts', index, 'id'], message });
      }
    });
  });

export type Chapter = z.infer<typeof chapterSchema>;
export type Part = Chapter['parts'][number];
export type Curve = z.infer<typeof curve>;
export type Drawing = Part['drawing'];
export type DrawingOf<Kind extends Drawing['kind']> = Extract<Drawing, { kind: Kind }>;
export type Question = z.infer<typeof question>;
