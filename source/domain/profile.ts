/**
 * A person's profile (PLAN §5): their name, one record in their own database, encrypted there like everything
 * else (SECURITY §3). The device's list of people (`markers.ts`) holds only their random ids.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { characterCount, guarded, utf8Length } from './codec.ts';
import { declareRecord } from './kinds.ts';
import type { ProfileId } from './profile-id.ts';

/** A name as the person or their family wrote it: no space at either end, no control characters. */
export function isProfileName(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() !== value) return false;
  // The bytes first: they also cap how long the counting can take.
  if (value === '' || utf8Length(value) > PRODUCTION_LIMITS.profileNameMaxBytes || /\p{Cc}/u.test(value)) return false;
  return characterCount(value) <= PRODUCTION_LIMITS.profileNameMaxChars;
}

export const PROFILE_NAME_CODEC = guarded(
  isProfileName,
  `is not a name of 1 to ${String(PRODUCTION_LIMITS.profileNameMaxChars)} characters`,
);

export const PROFILE = declareRecord({
  kind: 'profile',
  format: FORMAT_LEDGER.kinds.profile,
  fields: { name: PROFILE_NAME_CODEC },
  // As many syllables and as many bytes as a name may have: each a letter with a dot, a vowel sign and a moon-dot.
  longest: { name: 'म़ाँ'.repeat(PRODUCTION_LIMITS.profileNameMaxChars) },
  single: true,
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: false, send: 'settle' },
});

/** A person on this device, by the name in their own database. */
export interface ProfileEntry {
  readonly id: ProfileId;
  readonly name: string;
}
