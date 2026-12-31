import { z } from 'zod';
import { readFormula } from '@/plot/formula';

export const id = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and hyphens');
export const text = z.string().trim().min(1, 'Must not be empty');

/** A formula of x that can be worked out, such as `x^3 - 3*x`. */
export const formula = text.superRefine((value, context) => {
  try {
    readFormula(value);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Cannot be read';
    context.addIssue({ code: 'custom', message });
  }
});
