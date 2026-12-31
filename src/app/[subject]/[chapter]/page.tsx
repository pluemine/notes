import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findChapter } from '@/content/find';
import { getContent } from '@/content/read';
import { ChapterPage } from '@/site/chapter/chapter-page';

export const dynamicParams = false;

export const generateStaticParams = () =>
  getContent().subjects.flatMap(({ id, chapters }) =>
    chapters.map((chapter) => ({ subject: id, chapter: chapter.id })),
  );

type Props = PageProps<'/[subject]/[chapter]'>;

const find = async (params: Props['params']) => {
  const { subject, chapter } = await params;
  return findChapter(getContent(), subject, chapter);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { chapter, subject } = found;
  return { title: `${chapter.name}, ${subject.name}`, description: chapter.question };
}

export default async function Page({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  return <ChapterPage {...found} />;
}
