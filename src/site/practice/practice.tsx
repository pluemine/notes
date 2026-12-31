import { ArrowUpRight } from 'lucide';
import type { Question } from '@/content/chapter';
import { findSource } from '@/content/find';
import type { Subject } from '@/content/schema';
import { Icon } from '@/ui/icon/icon';
import { Link } from '@/ui/link/link';
import { hrefOfChapter } from '../addresses';
import { PartFrame } from '../chapter/part-frame';
import { RichText } from '../math/math-text';
import { Graph } from './graph';
import { Picture } from './picture';
import styles from './practice.module.css';
import { Questions } from './questions';

/** The way to the part that explains a question. */
function Source({ subject, from }: { subject: Subject; from: string }) {
  const found = findSource(subject, from);
  if (!found) return null;
  const { chapter, part } = found;
  return (
    <Link href={`${hrefOfChapter(subject.id, chapter.id)}#${part.id}`} data-control="">
      <span>Explained in</span>
      <span className={styles.sourceName}>
        {part.title}
        <Icon node={ArrowUpRight} size={16} />
      </span>
    </Link>
  );
}

/** Questions to answer, with the way to each answer. */
export function Practice({
  subject,
  chapter,
  practice: { id, name, text, questions },
}: {
  subject: Subject;
  chapter: string;
  practice: { id: string; name: string; text: string; questions: Question[] };
}) {
  return (
    <PartFrame id={id} title={name} text={text}>
      <Questions
        place={`${hrefOfChapter(subject.id, chapter)}#${id}`}
        questions={questions.map(({ level, from, ask, picture, options, steps, graph }) => ({
          level,
          ask: <RichText text={ask} />,
          picture: picture && <Picture picture={picture} />,
          options: options.map((option) => ({
            text: <RichText text={option.text} />,
            isRight: option.isRight ?? false,
            says: <RichText text={option.says} />,
          })),
          steps: steps.map((step, index) => <RichText key={index} text={step} />),
          graph: graph && <Graph graph={graph} />,
          isGraphGiven: graph?.isGiven ?? false,
          source: from !== undefined && <Source subject={subject} from={from} />,
        }))}
      />
    </PartFrame>
  );
}
