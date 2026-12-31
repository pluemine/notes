import { describe, expect, it } from 'vitest';
import { arrangeMaps } from '@/content/arrange';
import type { Collection, Field, Subject } from '@/content/schema';

const fields: Field[] = [
  { id: 'math', name: 'Math', color: 'red' },
  { id: 'art', name: 'Art', color: 'blue' },
  { id: 'music', name: 'Music', color: 'gray' },
];
const collections: Collection[] = [
  {
    id: 'school',
    name: 'School',
    groups: [
      { id: 'first', name: 'First' },
      { id: 'second', name: 'Second' },
      { id: 'third', name: 'Third' },
    ],
  },
  { id: 'hobby', name: 'Hobby', groups: [{ id: 'evenings', name: 'Evenings' }] },
];
const subject = (id: string, group: string, field: string, order: number): Subject => ({
  id,
  name: id,
  group,
  field,
  order,
  summary: 'What it is about.',
  chapters: [],
});

describe('arrangeMaps', () => {
  it('has no map without subjects', () => {
    expect(arrangeMaps({ fields, collections, subjects: [] })).toEqual([]);
  });

  it('puts a single subject on one row with room for one', () => {
    const [map, ...others] = arrangeMaps({
      fields,
      collections,
      subjects: [subject('painting', 'second', 'art', 1)],
    });
    expect(others).toEqual([]);
    expect(map?.fields.map(({ id }) => id)).toEqual(['art']);
    expect(map?.groups.map(({ id }) => id)).toEqual(['second']);
    expect(map?.room).toBe(1);
    expect(map?.groups[0]?.stops).toMatchObject([{ column: 0, row: 0 }]);
  });

  it('gives every group the same room and centres the shorter rows', () => {
    const [map] = arrangeMaps({
      fields,
      collections,
      subjects: [
        subject('c', 'first', 'math', 3),
        subject('a', 'first', 'math', 1),
        subject('b', 'first', 'math', 2),
        subject('drawing', 'first', 'art', 1),
        subject('d', 'third', 'math', 1),
        subject('e', 'third', 'math', 2),
      ],
    });
    expect(map?.room).toBe(3);
    expect(
      map?.groups.map(({ id, stops }) => [
        id,
        stops.map((stop) => [stop.subject.id, stop.column, stop.row]),
      ]),
    ).toEqual([
      [
        'first',
        [
          ['a', 0, 0],
          ['b', 2, 0],
          ['c', 4, 0],
          ['drawing', 2, 1],
        ],
      ],
      [
        'third',
        [
          ['d', 7, 0],
          ['e', 9, 0],
        ],
      ],
    ]);
  });

  it('makes one map for each collection that has subjects', () => {
    const maps = arrangeMaps({
      fields,
      collections,
      subjects: [subject('piano', 'evenings', 'music', 1), subject('algebra', 'first', 'math', 1)],
    });
    expect(maps.map(({ collection }) => collection.id)).toEqual(['school', 'hobby']);
    expect(maps.map((map) => map.fields.map(({ id }) => id))).toEqual([['math'], ['music']]);
  });
});
