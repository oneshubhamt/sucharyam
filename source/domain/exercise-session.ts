/**
 * A session of a programme (DATA §1; RESEARCH §2): done, partly, or not today, never "missed". It keeps
 * one occurrence of the plan (PLAN §9: `item:day:slot`), works the same at home or supervised, and is
 * marked when it was supervised. The pain faces after it are optional (PLAN §6), and missing is stored
 * as missing.
 *
 * Declared in package S.1; recorded from package S.2, which brings the plan it keeps.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { literal, oneOf, optional, text, wholeNumber } from './codec.ts';
import { declareFact } from './kinds.ts';

export const SESSION_STATES = ['done', 'partly', 'not-today'] as const;
export type SessionState = (typeof SESSION_STATES)[number];

export const EXERCISE_SESSION = declareFact({
  kind: 'session',
  format: FORMAT_LEDGER.kinds.session,
  fields: {
    /** The occurrence it keeps. */
    occ: text(1, PRODUCTION_LIMITS.occurrenceKeyMaxChars),
    state: oneOf(SESSION_STATES),
    /** There only when it was supervised. */
    supervised: optional(literal(true)),
    /** The three faces: 0 none, 1 some, 2 a lot. */
    pain: optional(wholeNumber(0, 2)),
  },
  sync: { key: 'id', fingerprint: 'fields-and-time', shard: 'month', conflict: 'laterWins', tombstones: true, send: 'settle' },
});
