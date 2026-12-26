/**
 * The library of sounds (PLAN §10): `content/sounds/<language>/<key>.mp3`, one for each different step, whichever exercises
 * share it, and for each paragraph of the teaching. This says what is still to be made, writes the app's list of what there is, and finds steps that say the same in
 * slightly other words, which are cheaper and calmer as one.
 */

import fs from 'node:fs';
import path from 'node:path';
import { EXERCISES } from '../content/exercises.ts';
import { PLANS } from '../content/plans.ts';
import { soundKey } from '../source/core/sounds.ts';
import { LANGUAGES, type Language } from '../source/domain/choices.ts';
import { ROOT } from './repo.ts';

const FOLDER = path.join(ROOT, 'content', 'sounds');
export const SOUND_INDEX = path.join(FOLDER, 'files.ts');

/** Every different line that is read aloud, by the key of its sound: the steps of the library and the paragraphs of the teaching. */
export function wordings(lang: Language): ReadonlyMap<string, string> {
  const lines = [...EXERCISES.flat().flatMap(({ steps }) => steps), ...PLANS.flat().flatMap(({ teaching }) => teaching.flatMap(({ text }) => text?.paragraphs ?? []))];
  return new Map(lines.flatMap(({ [lang]: words }) => (words === undefined ? [] : [[soundKey(words), words] as const])));
}

/** The keys of the sounds there are. */
export function made(lang: Language): readonly string[] {
  const folder = path.join(FOLDER, lang);
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder).map((file) => path.basename(file, '.mp3')).sort();
}

export const indexFile = (of: (lang: Language) => readonly string[] = made): string => `/**
 * The sounds of the exercises' steps (PLAN §10), by the key of their words (\`core/sounds.ts\`). Written by \`npm run sounds\`.
 * Only the app's bundler can read these imports, if there are any.
 */

import type { Language } from '../../source/domain/choices.ts';
${LANGUAGES.flatMap((lang) => of(lang).map((key) => `import ${lang}${key} from './${lang}/${key}.mp3';\n`)).join('')}
export const SOUND_FILES: Readonly<Record<Language, Readonly<Record<string, string>>>> = {
${LANGUAGES.map((lang) => `  ${lang}: {${of(lang).map((key) => ` '${key}': ${lang}${key},`).join('')}${of(lang).length === 0 ? '' : ' '}},\n`).join('')}};
`;

const wordsOf = (line: string): ReadonlySet<string> => new Set(line.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []);

/** Pairs of lines with most of their words in common: perhaps one step, worded twice. */
export function nearlyAlike(lines: readonly string[]): readonly (readonly [string, string])[] {
  return lines.flatMap((one, index) => lines.slice(index + 1).flatMap((other) => {
    const [a, b] = [wordsOf(one), wordsOf(other)];
    const shared = [...a].filter((word) => b.has(word)).length;
    return shared / (a.size + b.size - shared) >= 0.6 ? [[one, other] as const] : [];
  }));
}
