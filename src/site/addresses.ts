/** The page of a subject. */
export const hrefOfSubject = (subject: string) => `/${subject}/`;

/** The page of a chapter. */
export const hrefOfChapter = (subject: string, chapter: string) => `/${subject}/${chapter}/`;

/** The same page, whether or not its address ends with a slash. */
export const isSamePage = (one: string, other: string) =>
  one.replace(/\/$/, '') === other.replace(/\/$/, '');
