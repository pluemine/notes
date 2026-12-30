import type { Collection, Content, Field, Subject } from './schema';

export interface Stop {
  subject: Subject;
  field: Field;
  /** Where the stop begins, in half steps from 0, so that a short row can stand in the middle. */
  column: number;
  row: number;
}

export interface SubjectMap {
  collection: Collection;
  /** The groups that have subjects, each with its stops in the order they are read. */
  groups: { id: string; name: string; stops: Stop[] }[];
  /** The fields that have subjects. Each is one row. */
  fields: Field[];
  /** How many stops fit side by side in one group. It is the same for every group. */
  room: number;
}

/**
 * Lays the subjects of a collection out on one even grid: a part for each group and a row for each
 * field. What has no subjects is left out.
 */
export function arrangeMap(
  collection: Collection,
  { fields: allFields, subjects }: Pick<Content, 'fields' | 'subjects'>,
): SubjectMap {
  const rowOf = (group: string, field: string) =>
    subjects
      .filter((subject) => subject.group === group && subject.field === field)
      .sort((a, b) => a.order - b.order);

  const fields = allFields.filter(({ id }) =>
    collection.groups.some((group) => rowOf(group.id, id).length > 0),
  );
  const groups = collection.groups
    .map((group) => ({ ...group, rows: fields.map((field) => rowOf(group.id, field.id)) }))
    .filter(({ rows }) => rows.some((row) => row.length > 0));
  const room = Math.max(0, ...groups.flatMap(({ rows }) => rows.map((row) => row.length)));

  return {
    collection,
    fields,
    room,
    groups: groups.map(({ id, name, rows }, part) => ({
      id,
      name,
      stops: fields.flatMap((field, row) =>
        (rows[row] ?? []).map((subject, index, { length }) => ({
          subject,
          field,
          column: part * room * 2 + (room - length) + index * 2,
          row,
        })),
      ),
    })),
  };
}

/** One map for each collection that has subjects. */
export const arrangeMaps = (content: Pick<Content, 'collections' | 'fields' | 'subjects'>) =>
  content.collections
    .map((collection) => arrangeMap(collection, content))
    .filter(({ groups }) => groups.length > 0);
