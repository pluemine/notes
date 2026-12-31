import { placesOf } from '@/content/find';
import type { Field, Subject } from '@/content/schema';
import { Link } from '@/ui/link/link';
import { enter, revealGroup } from '@/ui/reveal/enter';
import { Words } from '@/ui/words/words';
import { hrefOfChapter } from '../addresses';
import { colorOf } from '../color';
import { Dock } from '../frame/dock';
import { SitePage } from '../frame/site-page';
import styles from './subject-page.module.css';

/** A subject: what it is about, and its chapters as stops on the line of its field. */
export function SubjectPage({ subject, field }: { subject: Subject; field: Field }) {
  const { id, name, summary, chapters } = subject;
  const [first] = chapters;
  return (
    <SitePage
      dock={
        first && (
          <Dock
            label="Subject"
            name={name}
            count={`${String(chapters.length)} ${chapters.length === 1 ? 'chapter' : 'chapters'}`}
            next={{
              href: hrefOfChapter(id, first.id),
              does: 'Start',
              name: first.name,
            }}
          />
        )
      }
    >
      <div className={`container ${styles.subject}`} style={colorOf(field.color)}>
        <div className={styles.about} {...revealGroup}>
          <h1>
            <Words text={name} />
          </h1>
          <p {...enter('rise', 160)}>{summary}</p>
        </div>
        <ol className={styles.chapters} {...revealGroup}>
          {chapters.map((chapter, index) => (
            <li key={chapter.id} {...enter('rise', 240 + index * 60)}>
              <Link href={hrefOfChapter(id, chapter.id)} data-control="">
                <h2>{chapter.name}</h2>
                <p>{chapter.question}</p>
              </Link>
              <ul>
                {placesOf(chapter).map((place) => (
                  <li key={place.id}>
                    <Link href={`${hrefOfChapter(id, chapter.id)}#${place.id}`} data-control="">
                      {place.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </SitePage>
  );
}
