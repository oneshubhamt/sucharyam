/**
 * Profile ids (PLAN §5). An id says whose data something is, never changes with the person's name,
 * and doubles as their storage scope (DATA §2). It is chance alone, so it says nothing of the person
 * (SECURITY §3). Its spelling is a canonical identity, kept in `contracts/canonical-identities.ts`; this
 * module gives it a type, so a string that has not been checked cannot be used as one.
 */

import { PROFILE_ID_PATTERN } from '../../contracts/canonical-identities.ts';
import { guarded } from './codec.ts';

declare const PROFILE_ID: unique symbol;

/** A string checked to be a profile id. Only `isProfileId` makes one. */
export type ProfileId = string & { readonly [PROFILE_ID]: true };

export function isProfileId(value: unknown): value is ProfileId {
  return typeof value === 'string' && PROFILE_ID_PATTERN.test(value);
}

/** Makes a profile id from sixteen random bytes, as hex. */
export function makeProfileId(random: string): ProfileId {
  const id = `prof_${random}`;
  if (!isProfileId(id)) throw new RangeError('A profile id needs 32 lowercase hex digits.');
  return id;
}

export const PROFILE_ID_CODEC = guarded(isProfileId, 'is not a profile id');
