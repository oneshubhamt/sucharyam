/**
 * The programme a person is on (PLAN §9; RESEARCH §2): which plan of the library, the level they are on, and
 * the day it starts. One record per person, written behind the For family door. What is due on a day is worked
 * out from it (`source/core/programme.ts`), never stored; what was done names the plan's version itself.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { wholeNumber, type Decoded } from './codec.ts';
import { declareRecord } from './kinds.ts';
import { LIBRARY_VERSION_CODEC } from './library-id.ts';
import { ISO_DAY_CODEC } from './time.ts';

export const PROGRAMME = declareRecord({
  kind: 'programme',
  format: FORMAT_LEDGER.kinds.programme,
  fields: {
    plan: LIBRARY_VERSION_CODEC,
    /** Counted from 1. */
    level: wholeNumber(1, PRODUCTION_LIMITS.planLevelsMax),
    /** The first day of it. */
    from: ISO_DAY_CODEC,
  },
  longest: { plan: { id: 'x'.repeat(PRODUCTION_LIMITS.libraryIdMaxChars), version: PRODUCTION_LIMITS.libraryVersionMax }, level: PRODUCTION_LIMITS.planLevelsMax, from: '2000-01-01' },
  onePer: [],
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: true, send: 'settle' },
});

export type Programme = Decoded<typeof PROGRAMME.content>;
