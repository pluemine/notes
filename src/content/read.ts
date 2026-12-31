import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import type { z } from 'zod';
import { contentSchema, type Content } from './schema';

function readJson(directory: string, file: string): unknown {
  try {
    return JSON.parse(readFileSync(join(directory, file), 'utf8'));
  } catch (error) {
    throw new Error(`${file}: ${error instanceof Error ? error.message : 'cannot be read'}`, {
      cause: error,
    });
  }
}

/** Every subject is a folder, and its name is the id of the subject. */
function readSubjects(directory: string): object[] {
  const folder = join(directory, 'subjects');
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name)
    .sort()
    .map((id) => {
      const file = `subjects/${id}/subject.json`;
      const subject = readJson(directory, file);
      if (typeof subject !== 'object' || subject === null) {
        throw new Error(`${file}: must hold one object`);
      }
      if ('id' in subject) throw new Error(`${file}, id: comes from the name of the folder`);
      return { ...subject, id, chapters: readChapters(directory, `subjects/${id}/chapters`) };
    });
}

/** Every chapter is a file such as `01-limits.json`. The number sets the order, the rest the id. */
function readChapters(directory: string, folder: string): object[] {
  if (!existsSync(join(directory, folder))) return [];
  return readdirSync(join(directory, folder))
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => {
      const file = `${folder}/${name}`;
      const [, id] = /^\d\d-(.+)\.json$/.exec(name) ?? [];
      if (id === undefined) throw new Error(`${file}: must have a name such as 01-limits.json`);
      const chapter = readJson(directory, file);
      if (typeof chapter !== 'object' || chapter === null) {
        throw new Error(`${file}: must hold one object`);
      }
      if ('id' in chapter) throw new Error(`${file}, id: comes from the name of the file`);
      return { ...chapter, id };
    });
}

/** Names the file and the field of a mistake: `subjects/calculus/subject.json, field: …`. */
function describe(issue: z.core.$ZodIssue, subjects: object[]): string {
  const [list, index, ...rest] = issue.path;
  const subject = list === 'subjects' && typeof index === 'number' ? subjects[index] : undefined;
  const [field, place, ...inside] = rest;
  let where = [`${String(list)}.json`, ...issue.path.slice(1)];
  if (subject && 'id' in subject) {
    const folder = `subjects/${String(subject.id)}`;
    const chapters =
      'chapters' in subject && Array.isArray(subject.chapters) ? subject.chapters : [];
    const chapter: unknown = typeof place === 'number' ? chapters[place] : undefined;
    where =
      field === 'chapters' && typeof chapter === 'object' && chapter !== null && 'id' in chapter
        ? [`${folder}/chapters/${String(chapter.id)}`, ...inside]
        : [`${folder}/subject.json`, ...rest];
  }
  return `${where.map(String).join(', ')}: ${issue.message}`;
}

/** Reads and checks every content file. Throws a list of every mistake found. */
export function readContent(directory: string): Content {
  const subjects = readSubjects(directory);
  const result = contentSchema.safeParse({
    site: readJson(directory, 'site.json'),
    fields: readJson(directory, 'fields.json'),
    collections: readJson(directory, 'collections.json'),
    subjects,
  });
  if (!result.success) {
    const mistakes = result.error.issues.map((issue) => `- ${describe(issue, subjects)}`);
    throw new Error(`The content has mistakes:\n${mistakes.join('\n')}`);
  }
  return result.data;
}

/** The content of the site, read once for each page that is drawn. */
export const getContent = cache(() => readContent(join(process.cwd(), 'content')));
