/**
 * A session of a programme (DATA §1; RESEARCH §2): done, partly, or not today, never "missed". It keeps
 * one occurrence of the plan (PLAN §9: `item:day:slot`), works the same at home or supervised, and is
 * marked when it was supervised. The pain faces after it are optional (PLAN §6), and missing is stored
 * as missing.
 *
 * It names the versions of the plan and of the exercise that were shown, so what a patient was asked to do can
 * be looked up later, whatever has changed since; and how much was done, when that was said (owner, 22 Dec 2026).
 *
 * Declared in package S.1; recorded from package S.2a (`source/app/programme.ts`).
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { literal, object, oneOf, optional, text, wholeNumber } from './codec.ts';
import { declareFact } from './kinds.ts';
import { LIBRARY_VERSION_CODEC } from './library-id.ts';

export const SESSION_STATES = ['done', 'partly', 'not-today'] as const;
export type SessionState = (typeof SESSION_STATES)[number];

export const EXERCISE_SESSION = declareFact({
  kind: 'session',
  format: FORMAT_LEDGER.kinds.session,
  fields: {
    /** The occurrence it keeps (`occurrence.ts`). */
    occ: text(1, PRODUCTION_LIMITS.occurrenceKeyMaxChars),
    state: oneOf(SESSION_STATES),
    /** The plan it was part of, and the exercise as it was shown. */
    plan: LIBRARY_VERSION_CODEC,
    exercise: LIBRARY_VERSION_CODEC,
    /**
     * How much was done, when it was said: the sets and, if known, how much each held, in the unit of that version of
     * the exercise (`DOSE_TYPES`: repetitions, seconds, minutes or metres). Without it, `done` means the dose that version of
     * the plan asks for, and `partly` means some of it, how much unknown.
     */
    did: optional(object({ sets: wholeNumber(1, PRODUCTION_LIMITS.sessionSetsMax), each: optional(wholeNumber(1, PRODUCTION_LIMITS.sessionEachMax)) })),
    /** There only when it was supervised. */
    supervised: optional(literal(true)),
    /** The three faces: 0 none, 1 some, 2 a lot. */
    pain: optional(wholeNumber(0, 2)),
  },
  onePer: ['day', 'occ'],
  // Which state it was, whether an amount or a pain face was given, and which: none of it may show in the length.
  longest: {
    state: 'not-today',
    did: { sets: PRODUCTION_LIMITS.sessionSetsMax, each: PRODUCTION_LIMITS.sessionEachMax },
    supervised: true,
    pain: 2,
  },
  sync: { key: 'id', fingerprint: 'fields-and-time', shard: 'month', conflict: 'laterWins', tombstones: true, send: 'settle' },
});
