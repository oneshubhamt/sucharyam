/** The sounds of an exercise's steps, and of a page of teaching (PLAN §10, "Heard as well as read"). */

import { SOUND_FILES } from '../../content/sounds/files.ts';
import { soundsFor } from '../core/sounds.ts';
import type { Language } from '../domain/choices.ts';
import type { Words } from '../domain/exercise.ts';

/** Where the sound of each line is, in order; null unless all of them have one in this language. */
export function soundsOf(lines: readonly Words[], lang: Language): readonly string[] | null {
  const files = soundsFor(lines.map(({ [lang]: words }) => words ?? ''), SOUND_FILES[lang]);
  // The build gives each file's address from the script that names it.
  return files?.map((file) => new URL(file, import.meta.url).href) ?? null;
}
