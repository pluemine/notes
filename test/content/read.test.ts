import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readContent } from '@/content/read';

let directory: string;

const write = (file: string, value: unknown) => {
  const path = join(directory, file);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value));
};

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'content-'));
  cpSync('content', directory, {
    recursive: true,
    filter: (source) => !source.endsWith('subjects'),
  });
  write('fields.json', [{ id: 'math', name: 'Math', color: 'red' }]);
  write('collections.json', [
    { id: 'school', name: 'School', groups: [{ id: 'first', name: 'First' }] },
  ]);
});

afterEach(() => {
  rmSync(directory, { recursive: true });
});

const algebra = { name: 'Algebra', group: 'first', field: 'math', order: 1 };

describe('readContent', () => {
  it('reads the content of this site', () => {
    expect(() => readContent('content')).not.toThrow();
  });

  it('works without any subjects', () => {
    expect(readContent(directory).subjects).toEqual([]);
  });

  it('takes the id of a subject from its folder', () => {
    write('subjects/algebra/subject.json', algebra);
    expect(readContent(directory).subjects).toEqual([{ id: 'algebra', ...algebra }]);
  });

  it('refuses an id inside the file of a subject', () => {
    write('subjects/algebra/subject.json', { ...algebra, id: 'geometry' });
    expect(() => readContent(directory)).toThrow(/algebra\/subject\.json, id: comes from/);
  });

  it('names the file and the field of every mistake', () => {
    write('subjects/algebra/subject.json', { ...algebra, field: 'maths' });
    write('subjects/geometry/subject.json', { ...algebra, name: '', group: 'last' });
    expect(() => readContent(directory)).toThrow(
      /subjects\/geometry\/subject\.json, name: Must not be empty/,
    );
    write('subjects/geometry/subject.json', { ...algebra, group: 'last' });
    expect(() => readContent(directory)).toThrow(
      /algebra\/subject\.json, field: "maths" is not in fields\.json\n.*geometry\/subject\.json, group: "last" is not in collections\.json/,
    );
  });

  it('refuses two subjects in one place', () => {
    write('subjects/algebra/subject.json', algebra);
    write('subjects/geometry/subject.json', { ...algebra, name: 'Geometry' });
    expect(() => readContent(directory)).toThrow(/geometry.*order: Another subject/);
  });

  it('refuses an id that is used twice', () => {
    write('fields.json', [
      { id: 'math', name: 'Math', color: 'red' },
      { id: 'math', name: 'More math', color: 'blue' },
    ]);
    expect(() => readContent(directory)).toThrow(/fields\.json, 1, id: "math" is used twice/);
  });

  it('names a file that is not valid JSON', () => {
    write('subjects/algebra/subject.json', '{');
    expect(() => readContent(directory)).toThrow(/^subjects\/algebra\/subject\.json: /);
  });
});
