import type { Chapter } from '@/content/chapter';
import { placesOf, practicesOf } from '@/content/find';
import type { Field, Subject } from '@/content/schema';
import { hrefOfChapter, hrefOfSubject } from '../addresses';
import { colorOf } from '../color';
import { Drawing } from '../drawings/drawing';
import { SitePage } from '../frame/site-page';
import { Practice } from '../practice/practice';
import { ChapterDock } from './chapter-dock';
import { PartFrame } from './part-frame';
import { Parts } from './parts';
import styles from './chapter-page.module.css';

/** A chapter: its parts one at a time, then its questions. */
export function ChapterPage({
  subject,
  field,
  chapter,
}: {
  subject: Subject;
  field: Field;
  chapter: Chapter;
}) {
  const { id: chapterId, name, parts } = chapter;
  const next = subject.chapters[subject.chapters.findIndex(({ id }) => id === chapterId) + 1];
  const places = placesOf(chapter);
  return (
    <SitePage
      isFull
      dock={
        <ChapterDock
          name={name}
          href={hrefOfSubject(subject.id)}
          places={places}
          next={
            next
              ? { href: hrefOfChapter(subject.id, next.id), does: 'Next chapter', name: next.name }
              : { href: hrefOfSubject(subject.id), does: 'All chapters' }
          }
        />
      }
    >
      <div className={`container ${styles.chapter}`} style={colorOf(field.color)}>
        <h1 className="visually-hidden">{name}</h1>
        <Parts
          ids={places.map(({ id }) => id)}
          questions={practicesOf(chapter).map((practice) => (
            <Practice key={practice.id} subject={subject} chapter={chapterId} practice={practice} />
          ))}
        >
          {parts.map(({ id, title, text, facts, try: hint, drawing }) => (
            <PartFrame key={id} id={id} title={title} text={text} facts={facts} hint={hint}>
              <Drawing drawing={drawing} />
            </PartFrame>
          ))}
        </Parts>
      </div>
    </SitePage>
  );
}
