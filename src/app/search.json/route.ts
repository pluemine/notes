import { getContent } from '@/content/read';
import { entriesOf } from '@/content/search';
import { hrefOfChapter, hrefOfSubject } from '@/site/addresses';

export const dynamic = 'force-static';

/** What the search looks through. It is loaded when the search is opened for the first time. */
export const GET = () =>
  Response.json(
    entriesOf(getContent(), (subject, chapter) =>
      chapter === undefined ? hrefOfSubject(subject) : hrefOfChapter(subject, chapter),
    ),
  );
