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
      return { ...subject, id };
    });
}

/** Names the file and the field of a mistake: `subjects/calculus/subject.json, field: …`. */
function describe(issue: z.core.$ZodIssue, subjects: object[]): string {
  const [list, ...path] = issue.path;
  const [index, ...field] = path;
  const subject = list === 'subjects' && typeof index === 'number' ? subjects[index] : undefined;
  const where =
    subject && 'id' in subject
      ? [`subjects/${String(subject.id)}/subject.json`, ...field]
      : [`${String(list)}.json`, ...path];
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
