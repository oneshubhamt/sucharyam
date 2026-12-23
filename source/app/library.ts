/** What the screens may ask of the library (`content/`): an exercise or a plan by its id and version. */

import { EXERCISES } from '../../content/exercises.ts';
import { PLANS } from '../../content/plans.ts';
import type { Exercise } from '../domain/exercise.ts';
import type { LibraryVersion, Plan } from '../domain/plan.ts';

/** The version asked for, or the latest; undefined where the library has none. */
function versionOf<T extends LibraryVersion>(all: readonly (readonly T[])[], id: string, version: number | undefined): T | undefined {
  const versions = all.find((one) => one[0]?.id === id);
  return version === undefined ? versions?.at(-1) : versions?.find((one) => one.version === version);
}

export const exerciseOf = (id: string, version?: number): Exercise | undefined => versionOf(EXERCISES, id, version);
/** The latest version of every plan. */
export const latestPlans = (): readonly Plan[] => PLANS.flatMap((versions) => versions.slice(-1));

export const planOf = (id: string, version?: number): Plan | undefined => versionOf(PLANS, id, version);
