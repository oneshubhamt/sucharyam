/**
 * The reminders sent to the phone's calendar (PLAN §11): for each slot of the day, the time it rings and, where the
 * exercises end with the operation, the last day. The calendar keeps them; this record only says what it was given, so
 * that the app can say when that is no longer right.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { guarded, list, object, oneOf, optional, type Decoded } from './codec.ts';
import { declareRecord } from './kinds.ts';
import { SLOTS } from './plan.ts';
import { ISO_DAY_CODEC } from './time.ts';

declare const CLOCK_TIME: unique symbol;
/** A time by the clock, `HH:MM`, from 00:00 to 23:59. */
export type ClockTime = string & { readonly [CLOCK_TIME]: true };

export const isClockTime = (value: unknown): value is ClockTime => typeof value === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/u.test(value);

const RING = object({
  slot: oneOf(SLOTS),
  time: guarded(isClockTime, 'is not a time by the clock (HH:MM)'),
  /** The last day it rings, if it ends. */
  until: optional(ISO_DAY_CODEC),
});
export type Ring = Decoded<typeof RING>;

export const REMINDERS = declareRecord({
  kind: 'reminders',
  format: FORMAT_LEDGER.kinds.reminders,
  /** One for each slot at most. */
  fields: { rings: list(RING, SLOTS.length) },
  // Whether they end with an operation, and at what times of the day, does not show.
  longest: { rings: SLOTS.map((slot) => ({ slot, time: '00:00', until: '2000-01-01' })) },
  onePer: [],
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: true, send: 'settle' },
});
