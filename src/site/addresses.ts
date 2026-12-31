/** The page of a subject. */
export const hrefOfSubject = (subject: string) => `/${subject}/`;

/** The page of a chapter. */
export const hrefOfChapter = (subject: string, chapter: string) => `/${subject}/${chapter}/`;

/** The same page, whether or not its address ends with a slash. */
export const isSamePage = (one: string, other: string) =>
  one.replace(/\/$/, '') === other.replace(/\/$/, '');

/** The file that the search looks through, seen from the address of the site. */
export const addressOfSearch = (site: string) => new URL('search.json', site).pathname;
