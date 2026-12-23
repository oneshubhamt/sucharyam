/** What the screens may ask of the library (`content/`): an exercise by its id and version. */

import { EXERCISES } from '../../content/exercises.ts';
import type { Exercise } from '../domain/exercise.ts';

/** An exercise as a plan pinned it, or its latest version; undefined where the library has none. */
export function exerciseOf(id: string, version?: number): Exercise | undefined {
  const versions = EXERCISES.find((all) => all[0]?.id === id);
  return version === undefined ? versions?.at(-1) : versions?.find((exercise) => exercise.version === version);
}
