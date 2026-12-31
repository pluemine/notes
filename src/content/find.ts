import type { Chapter } from './chapter';
import type { Content, Field, Subject } from './schema';

/** The subject of an address, with its field. */
export function findSubject(
  { subjects, fields }: Pick<Content, 'subjects' | 'fields'>,
  id: string,
): { subject: Subject; field: Field } | undefined {
  const subject = subjects.find((item) => item.id === id);
  const field = fields.find((item) => item.id === subject?.field);
  return subject && field && { subject, field };
}

/** The chapter of an address, with its subject and field. */
export function findChapter(
  content: Pick<Content, 'subjects' | 'fields'>,
  subject: string,
  id: string,
): { subject: Subject; field: Field; chapter: Chapter } | undefined {
  const found = findSubject(content, subject);
  const chapter = found?.subject.chapters.find((item) => item.id === id);
  return found && chapter && { ...found, chapter };
}

/** The questions of a chapter: its practice, and its sets. */
export const practicesOf = ({ practice, sets }: Chapter) => [
  ...(practice ? [{ id: 'practice', name: 'Practice', ...practice }] : []),
  ...sets,
];

/** Every place of a chapter from the top: its parts, then its questions. */
export const placesOf = (chapter: Chapter) => [
  ...chapter.parts.map(({ id, title }) => ({ id, name: title, hasQuestions: false })),
  ...practicesOf(chapter).map(({ id, name }) => ({ id, name, hasQuestions: true })),
];

/** The part that a question is from, given as `chapter/part`. */
export function findSource({ chapters }: Pick<Subject, 'chapters'>, source: string) {
  const [chapterId, partId] = source.split('/');
  const chapter = chapters.find(({ id }) => id === chapterId);
  const part = chapter?.parts.find(({ id }) => id === partId);
  return chapter && part && { chapter, part };
}
