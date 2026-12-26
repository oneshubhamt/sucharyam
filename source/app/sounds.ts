/** The sounds of an exercise's steps (PLAN §10, "Heard as well as read"). */

import { SOUND_FILES } from '../../content/sounds/files.ts';
import { soundsFor } from '../core/sounds.ts';
import type { Language } from '../domain/choices.ts';
import type { Exercise } from '../domain/exercise.ts';

/** Where the sound of each step is, in order; null unless all of them have one in this language. */
export function soundsOf({ steps }: Exercise, lang: Language): readonly string[] | null {
  const files = soundsFor(steps.map(({ [lang]: words }) => words ?? ''), SOUND_FILES[lang]);
  // The build gives each file's address from the script that names it.
  return files?.map((file) => new URL(file, import.meta.url).href) ?? null;
}
