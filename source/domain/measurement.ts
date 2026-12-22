/**
 * A measurement (DATA §1; DECISIONS, 16 Dec 2026): one shape for every measure, so a further measure
 * needs no change of stored format. It says which measure, the value, where on the body if anywhere,
 * and how it was taken. Each measure (its unit, its bounds, which way is better) is declared once, in
 * `content/measures.ts`; the codec checks only the form, so a measure a newer version declares is read
 * here too. A command checks the value against the measure before it writes.
 *
 * Declared in package S.1; the first that is recorded is weekly steps, in package S.2.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { guarded, oneOf, optional } from './codec.ts';
import { declareFact } from './kinds.ts';

const MEASURE_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;
const SITE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?::(?:left|right))?$/u;
const ID_MAX_CHARS = 64;

/** The form of a measure's id: lowercase words joined by hyphens, such as `weekly-steps`. */
export function isMeasureId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= ID_MAX_CHARS && MEASURE_ID.test(value);
}

/** Where on the body: a structure of the atlas and, where it has one, its side (`knee:left`). */
export function isSite(value: unknown): value is string {
  return typeof value === 'string' && value.length <= ID_MAX_CHARS && SITE.test(value);
}

/** How a measurement was taken. */
export const MEASURED_HOW = ['entered', 'questionnaire', 'device'] as const;
export type MeasuredHow = (typeof MEASURED_HOW)[number];

export const MEASURE_ID_CODEC = guarded(isMeasureId, 'is not the id of a measure');

export const MEASUREMENT = declareFact({
  kind: 'measurement',
  format: FORMAT_LEDGER.kinds.measurement,
  fields: {
    measure: MEASURE_ID_CODEC,
    value: guarded((value): value is number => typeof value === 'number' && Number.isFinite(value), 'is not a number'),
    site: optional(guarded(isSite, 'is not a place on the body')),
    how: oneOf(MEASURED_HOW),
  },
  sync: { key: 'id', fingerprint: 'fields-and-time', shard: 'month', conflict: 'laterWins', tombstones: true, send: 'settle' },
});

/** What `content/` says of a measure. */
export interface MeasureDeclaration {
  readonly unit: 'steps';
  /** What one value covers: the week that ends on the measurement's day. */
  readonly covers: 'week';
  /** The bounds of a value; one outside them is a slip of the finger, not a measurement. */
  readonly min: number;
  readonly max: number;
  readonly whole: boolean;
  /** Which way is better, for charts. */
  readonly better: 'higher' | 'lower' | 'neither';
  /** Whether a study's setup can turn it on as an optional log. */
  readonly optionalLog: boolean;
  /** Why the bounds are what they are, and where they come from. */
  readonly source: string;
}
