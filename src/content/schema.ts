import { z } from 'zod';

/**
 * The one definition of every content file. The types and the check at build time both come from
 * here, so they cannot drift apart.
 */

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and hyphens');
const text = z.string().trim().min(1, 'Must not be empty');
const link = z.url({ protocol: /^https$/, error: 'Must be a full https address' });

export const fieldColors = ['red', 'pink', 'violet', 'blue', 'gray'] as const;

const site = z.strictObject({
  /** The address of the first page, with `/` at the end. */
  url: link.endsWith('/', 'Must end with /'),
  /** The site this one belongs to. */
  mainSite: link,
  logo: text,
  /** Stands after the logo. */
  name: text,
  author: text,
  title: text,
  summary: text,
  /** What the first page says while there are no subjects. */
  empty: text,
});

/** A row of the map, with its own colour. The order in the file is the order on the map. */
const field = z.strictObject({ id, name: text, color: z.enum(fieldColors) });

/** Subjects that belong together, such as a year. The order in the file is the order on the map. */
const group = z.strictObject({ id, name: text });

/** Groups that belong together. Each collection has its own map. */
const collection = z.strictObject({ id, name: text, groups: z.array(group).min(1) });

const subject = z.strictObject({
  /** The name of its folder, and its address. */
  id,
  name: text,
  group: id,
  field: id,
  /** Its place among the subjects of the same group and field, from 1. */
  order: z.int().positive(),
});

const isRepeated = (items: string[], index: number) => items.indexOf(items[index] ?? '') < index;

export const contentSchema = z
  .strictObject({
    site,
    fields: z.array(field),
    collections: z.array(collection),
    subjects: z.array(subject),
  })
  .superRefine(({ fields, collections, subjects }, context) => {
    const report = (path: PropertyKey[], message: string) => {
      context.addIssue({ code: 'custom', path, message });
    };
    const fieldIds = fields.map((item) => item.id);
    const collectionIds = collections.map((item) => item.id);
    const groups = collections.flatMap((item, at) =>
      item.groups.map((entry, index) => ({
        id: entry.id,
        path: ['collections', at, 'groups', index],
      })),
    );
    const groupIds = groups.map((item) => item.id);
    const places = subjects.map((item) => `${item.group} ${item.field} ${item.order}`);

    fieldIds.forEach((name, index) => {
      if (isRepeated(fieldIds, index)) report(['fields', index, 'id'], `"${name}" is used twice`);
    });
    collectionIds.forEach((name, index) => {
      if (isRepeated(collectionIds, index)) {
        report(['collections', index, 'id'], `"${name}" is used twice`);
      }
    });
    groups.forEach(({ id: name, path }, index) => {
      if (isRepeated(groupIds, index)) report([...path, 'id'], `"${name}" is used twice`);
    });
    subjects.forEach((item, index) => {
      if (!fieldIds.includes(item.field)) {
        report(['subjects', index, 'field'], `"${item.field}" is not in fields.json`);
      }
      if (!groupIds.includes(item.group)) {
        report(['subjects', index, 'group'], `"${item.group}" is not in collections.json`);
      }
      if (isRepeated(places, index)) {
        report(['subjects', index, 'order'], 'Another subject has the same place');
      }
    });
  });

export type Content = z.infer<typeof contentSchema>;
export type Site = Content['site'];
export type Field = Content['fields'][number];
export type FieldColor = Field['color'];
export type Collection = Content['collections'][number];
export type Subject = Content['subjects'][number];
