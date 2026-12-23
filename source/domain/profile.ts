/**
 * A person's profile (PLAN §5): their name, one record in their own database, encrypted there like everything
 * else (SECURITY §3). The device's list of people (`markers.ts`) holds only their random ids.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { characterCount, guarded } from './codec.ts';
import { declareRecord } from './kinds.ts';
import type { ProfileId } from './profile-id.ts';

/** A name as the person or their family wrote it: no space at either end, no control characters. */
export function isProfileName(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() !== value) return false;
  const length = characterCount(value);
  return length >= 1 && length <= PRODUCTION_LIMITS.profileNameMaxChars && !/\p{Cc}/u.test(value);
}

export const PROFILE_NAME_CODEC = guarded(
  isProfileName,
  `is not a name of 1 to ${String(PRODUCTION_LIMITS.profileNameMaxChars)} characters`,
);

export const PROFILE = declareRecord({
  kind: 'profile',
  format: FORMAT_LEDGER.kinds.profile,
  fields: { name: PROFILE_NAME_CODEC },
  // As many syllables as a name may have, each a letter and its vowel sign: only a name that piles up more could show its length.
  longest: { name: 'मा'.repeat(PRODUCTION_LIMITS.profileNameMaxChars) },
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: false, send: 'settle' },
});

/** A person on this device, by the name in their own database. */
export interface ProfileEntry {
  readonly id: ProfileId;
  readonly name: string;
}
