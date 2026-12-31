import { placesOf } from './find';
import type { Content } from './schema';

/** One page or part of a page that can be found. */
export interface Entry {
  href: string;
  name: string;
  /** Where it is, such as its chapter. */
  where: string;
  /** Other names for it. */
  terms: string[];
  /** The words on it, without the formulas. */
  text: string;
}

const withoutFormulas = (text: string) => text.replace(/\$[^$]*\$/g, ' ');

/** Everything that can be found: subjects, their chapters, and the parts of each chapter. */
export function entriesOf(
  { subjects, collections }: Pick<Content, 'subjects' | 'collections'>,
  hrefOf: (subject: string, chapter?: string) => string,
): Entry[] {
  const groups = collections.flatMap((collection) => collection.groups);
  return subjects.flatMap((subject) => [
    {
      href: hrefOf(subject.id),
      name: subject.name,
      where: groups.find(({ id }) => id === subject.group)?.name ?? '',
      terms: [],
      text: subject.summary,
    },
    ...subject.chapters.flatMap((chapter) => {
      const href = hrefOf(subject.id, chapter.id);
      return [
        { href, name: chapter.name, where: subject.name, terms: [], text: chapter.question },
        ...placesOf(chapter).map(({ id, name }) => {
          const part = chapter.parts.find((item) => item.id === id);
          const facts = part?.facts.flatMap((fact) =>
            'name' in fact ? [fact.name, fact.means] : [fact.means],
          );
          return {
            href: `${href}#${id}`,
            name,
            where: chapter.name,
            terms: part?.terms ?? [],
            text: withoutFormulas([part?.text ?? '', ...(facts ?? [])].join(' ')),
          };
        }),
      ];
    }),
  ]);
}

/** Words in small letters, without accents and apostrophes, so that `lhopital` finds `L’Hôpital`. */
const wordsOf = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '');

/** The words to look through. `L’Hôpital` is also there without its article, as `hopital`. */
const wordsIn = (text: string) => [
  ...new Set([...wordsOf(text), ...wordsOf(text.replace(/(?<!\p{L})\p{L}['’]/gu, ''))]),
];

/** How well one word fits: best as a name, then as another name, last as a word on the page. */
function fit(word: string, name: string[], terms: string[], text: string[]): number {
  if (name.includes(word)) return 8;
  if (terms.includes(word)) return 7;
  if (name.some((item) => item.startsWith(word))) return 6;
  if (terms.some((item) => item.startsWith(word))) return 5;
  // Two letters begin too many words of a text.
  return word.length > 2 && text.some((item) => item.startsWith(word)) ? 1 : 0;
}

/** Reads the entries once. The result finds those that hold every word, the best first. */
export function readEntries(entries: Entry[]): (query: string, most: number) => Entry[] {
  const read = entries.map((entry) => ({
    entry,
    name: wordsIn(entry.name),
    terms: wordsIn(entry.terms.join(' ')),
    text: wordsIn(entry.text),
  }));
  return (query, most) => {
    const words = wordsOf(query);
    if (words.length === 0) return [];
    return read
      .map(({ entry, name, terms, text }) => {
        const fits = words.map((word) => fit(word, name, terms, text));
        return { entry, sum: fits.includes(0) ? 0 : fits.reduce((a, b) => a + b, 0) };
      })
      .filter(({ sum }) => sum > 0)
      .sort((one, other) => other.sum - one.sum)
      .slice(0, most)
      .map(({ entry }) => entry);
  };
}
