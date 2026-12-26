/** What the screens may ask of the library (`content/`): an exercise or a plan by its id and version. */

import { EXERCISES } from '../../content/exercises.ts';
import { PLANS } from '../../content/plans.ts';
import { COMPONENTS, type Exercise } from '../domain/exercise.ts';
import type { LibraryVersion, Plan } from '../domain/plan.ts';

/** The version asked for, or the latest; undefined where the library has none. */
function versionOf<T extends LibraryVersion>(all: readonly (readonly T[])[], id: string, version: number | undefined): T | undefined {
  const versions = all.find((one) => one[0]?.id === id);
  return version === undefined ? versions?.at(-1) : versions?.find((one) => one.version === version);
}

const latest = <T>(all: readonly (readonly T[])[]): readonly T[] => all.flatMap((versions) => versions.slice(-1));

export const exerciseOf = (id: string, version?: number): Exercise | undefined => versionOf(EXERCISES, id, version);
/** The list's headings: the study's five components, then what is in none of them. */
const HEADINGS = [...COMPONENTS, 'breathing'] as const;
/** The latest version of every exercise, under the heading it belongs to. */
export const exercisesByHeading = (): readonly { readonly heading: (typeof HEADINGS)[number]; readonly exercises: readonly Exercise[] }[] =>
  HEADINGS.map((heading) => ({ heading, exercises: latest(EXERCISES).filter(({ kind }) => kind === heading) }));
/** The latest version of every plan. */
export const latestPlans = (): readonly Plan[] => latest(PLANS);

export const planOf = (id: string, version?: number): Plan | undefined => versionOf(PLANS, id, version);
