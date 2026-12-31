import { describe, expect, it } from 'vitest';
import { readContent } from '@/content/read';
import { entriesOf, readEntries, type Entry } from '@/content/search';

const entry = (name: string, terms: string[] = [], text = ''): Entry => ({
  href: `/${name}/`,
  name,
  where: '',
  terms,
  text,
});

const find = readEntries([
  entry('Compare', ['L’Hôpital’s rule'], 'Each curve turns into its tangent.'),
  entry('Tangent'),
  entry('Slope', ['Tangent line']),
  entry('Inside out', ['Chain rule']),
]);
const names = (query: string) => find(query, 8).map(({ name }) => name);

describe('the search', () => {
  it('puts a name first, then another name, then a word of the text', () => {
    expect(names('tangent')).toEqual(['Tangent', 'Slope', 'Compare']);
  });

  it('finds the start of a word and needs every word', () => {
    expect(names('chain ru')).toEqual(['Inside out']);
    expect(names('chain tangent')).toEqual([]);
  });

  it('does not need accents, apostrophes or large letters', () => {
    expect(names("l'hopital")).toEqual(['Compare']);
    expect(names('LHOPITALS')).toEqual(['Compare']);
    expect(names('hôpital’s')).toEqual(['Compare']);
    expect(names('hopital')).toEqual(['Compare']);
  });

  it('finds nothing without a word', () => {
    expect(names('  ')).toEqual([]);
    expect(names('$')).toEqual([]);
  });

  it('knows every subject, chapter and part once', () => {
    const entries = entriesOf(readContent('content'), (subject, chapter) =>
      chapter === undefined ? `/${subject}/` : `/${subject}/${chapter}/`,
    );
    const hrefs = entries.map(({ href }) => href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const { text } of entries) expect(text).not.toContain('$');
  });
});
