import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findSubject } from '@/content/find';
import { getContent } from '@/content/read';
import { SubjectPage } from '@/site/subject/subject-page';

export const dynamicParams = false;

export const generateStaticParams = () => getContent().subjects.map(({ id }) => ({ subject: id }));

export async function generateMetadata({ params }: PageProps<'/[subject]'>): Promise<Metadata> {
  const found = findSubject(getContent(), (await params).subject);
  return found ? { title: found.subject.name, description: found.subject.summary } : {};
}

export default async function Page({ params }: PageProps<'/[subject]'>) {
  const found = findSubject(getContent(), (await params).subject);
  if (!found) notFound();
  return <SubjectPage {...found} />;
}
