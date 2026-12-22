/**
 * The ids of what `content/` declares (a measure, an exercise, a plan) and how stored data names one of its
 * versions. The codec checks only the form, so what a newer version of the app declares is read here too.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, object, wholeNumber } from './codec.ts';

const LIBRARY_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** Lowercase words joined by hyphens, such as `sit-to-stand`. */
export function isLibraryId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= PRODUCTION_LIMITS.libraryIdMaxChars && LIBRARY_ID.test(value);
}

/** One version of a thing in the library: its earlier versions stay there, so it can always be looked up (PLAN §10). */
export const LIBRARY_VERSION_CODEC = object({
  id: guarded(isLibraryId, 'is not the id of something in the library'),
  version: wholeNumber(1, PRODUCTION_LIMITS.libraryVersionMax),
});
