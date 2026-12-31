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

const algebra = {
  name: 'Algebra',
  group: 'first',
  field: 'math',
  order: 1,
  summary: 'Numbers that are not known yet.',
};
const curve = { formula: 'x^2', math: 'y = x^2', from: -1, to: 1, bottom: 0, top: 1 };
const lines = {
  name: 'Lines',
  question: 'What makes a line straight?',
  parts: [
    {
      id: 'slope',
      title: 'Slope',
      terms: ['Gradient'],
      text: 'It is the same everywhere.',
      facts: [],
      try: 'Drag the point',
      drawing: { kind: 'trace', shows: 'slope', curves: [{ name: 'A curve', curve, start: 0 }] },
    },
  ],
};

/** A subject has at least one chapter. */
const writeSubject = (id: string, subject: object) => {
  write(`subjects/${id}/subject.json`, subject);
  write(`subjects/${id}/chapters/01-lines.json`, lines);
};

describe('readContent', () => {
  it('reads the content of this site', () => {
    expect(() => readContent('content')).not.toThrow();
  });

  it('works without any subjects', () => {
    expect(readContent(directory).subjects).toEqual([]);
  });

  it('takes the id of a subject from its folder', () => {
    writeSubject('algebra', algebra);
    expect(readContent(directory).subjects).toEqual([
      { id: 'algebra', ...algebra, chapters: [{ id: 'lines', sets: [], ...lines }] },
    ]);
  });

  it('checks where a question of a set is explained', () => {
    const set = (from: string) => {
      const question = {
        level: 'Warm-up',
        from,
        ask: 'Is it straight?',
        options: [
          { text: 'Yes', isRight: true, says: 'Right.' },
          { text: 'No', says: 'Look again.' },
        ],
        steps: ['Look at it.'],
      };
      return { id: 'set-1', name: 'Set 1', text: 'Choose.', questions: [question] };
    };
    writeSubject('algebra', algebra);
    const mixed = { name: 'Mixed', question: 'Which one?' };
    write('subjects/algebra/chapters/02-mixed.json', { ...mixed, sets: [set('lines/slope')] });
    expect(readContent(directory).subjects[0]?.chapters[1]?.sets).toHaveLength(1);
    write('subjects/algebra/chapters/02-mixed.json', { ...mixed, sets: [set('lines/height')] });
    expect(() => readContent(directory)).toThrow(/"lines\/height" is not a part of a chapter/);
  });

  it('refuses a chapter with nothing in it', () => {
    writeSubject('algebra', algebra);
    write('subjects/algebra/chapters/01-lines.json', { ...lines, parts: [] });
    expect(() => readContent(directory)).toThrow(/parts: Needs a part or a set/);
  });

  it('refuses an id inside the file of a subject', () => {
    writeSubject('algebra', { ...algebra, id: 'geometry' });
    expect(() => readContent(directory)).toThrow(/algebra\/subject\.json, id: comes from/);
  });

  it('names the file and the field of every mistake', () => {
    writeSubject('algebra', { ...algebra, field: 'maths' });
    writeSubject('geometry', { ...algebra, name: '', group: 'last' });
    expect(() => readContent(directory)).toThrow(
      /subjects\/geometry\/subject\.json, name: Must not be empty/,
    );
    writeSubject('geometry', { ...algebra, group: 'last' });
    expect(() => readContent(directory)).toThrow(
      /algebra\/subject\.json, field: "maths" is not in fields\.json\n.*geometry\/subject\.json, group: "last" is not in collections\.json/,
    );
  });

  it('refuses two subjects in one place', () => {
    writeSubject('algebra', algebra);
    writeSubject('geometry', { ...algebra, name: 'Geometry' });
    expect(() => readContent(directory)).toThrow(/geometry.*order: Another subject/);
  });

  it('refuses an id that is used twice', () => {
    write('fields.json', [
      { id: 'math', name: 'Math', color: 'red' },
      { id: 'math', name: 'More math', color: 'blue' },
    ]);
    expect(() => readContent(directory)).toThrow(/fields\.json, 1, id: "math" is used twice/);
  });

  it('puts the chapters in the order of their numbers', () => {
    writeSubject('algebra', algebra);
    write('subjects/algebra/chapters/02-curves.json', { ...lines, name: 'Curves' });
    write('subjects/algebra/chapters/03-areas.json', { ...lines, name: 'Areas' });
    const [subject] = readContent(directory).subjects;
    expect(subject?.chapters.map(({ id }) => id)).toEqual(['lines', 'curves', 'areas']);
  });

  it('refuses a subject without chapters and a chapter without a number', () => {
    write('subjects/algebra/subject.json', algebra);
    expect(() => readContent(directory)).toThrow(/algebra\/subject\.json, chapters: Needs a file/);
    write('subjects/algebra/chapters/lines.json', lines);
    expect(() => readContent(directory)).toThrow(/chapters\/lines\.json: must have a name/);
  });

  it('refuses two chapters with one address', () => {
    writeSubject('algebra', algebra);
    write('subjects/algebra/chapters/02-lines.json', lines);
    expect(() => readContent(directory)).toThrow(/chapters\/lines, id: "lines" is used twice/);
  });

  it('leaves out hidden files', () => {
    writeSubject('algebra', algebra);
    write('subjects/algebra/chapters/.DS_Store', '');
    expect(readContent(directory).subjects[0]?.chapters).toHaveLength(1);
  });

  it('names the chapter and the field of a mistake', () => {
    writeSubject('algebra', algebra);
    write('subjects/algebra/chapters/01-lines.json', { ...lines, question: '' });
    expect(() => readContent(directory)).toThrow(
      /subjects\/algebra\/chapters\/lines, question: Must not be empty/,
    );
  });

  it('names a file that is not valid JSON', () => {
    write('subjects/algebra/subject.json', '{');
    expect(() => readContent(directory)).toThrow(/^subjects\/algebra\/subject\.json: /);
  });
});
