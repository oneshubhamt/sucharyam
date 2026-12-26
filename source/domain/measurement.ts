/**
 * A measurement (DATA §1; DECISIONS, 16 Dec 2026): one shape for every measure, so a further measure
 * needs no change of stored format. It says which measure, the value, where on the body if anywhere,
 * and how it was taken. Each measure (its unit, its bounds, which way is better) is declared once, in
 * `content/measures.ts`; the codec checks only the form, so a measure a newer version declares is read
 * here too. A command checks the value against the measure before it writes.
 *
 * Declared in package S.1; the first that are recorded, the daily pain and weekly steps, in package S.2a.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, oneOf, optional } from './codec.ts';
import { declareFact } from './kinds.ts';
import { isLibraryId } from './library-id.ts';

/** As long a name as the library takes. */
const LONGEST_NAME = 'x'.repeat(PRODUCTION_LIMITS.libraryIdMaxChars);

const SITE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?::(?:left|right))?$/u;

/** The form of a measure's id: lowercase words joined by hyphens, such as `weekly-steps`. */
export function isMeasureId(value: unknown): value is string {
  return isLibraryId(value);
}

/** Where on the body: a structure of the atlas and, where it has one, its side (`knee:left`). */
export function isSite(value: unknown): value is string {
  return typeof value === 'string' && value.length <= PRODUCTION_LIMITS.libraryIdMaxChars && SITE.test(value);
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
  onePer: ['day', 'measure', 'site'],
  // Which measure it is and where on the body tell as much as the value does. The number is one that JSON writes at its longest.
  longest: { measure: LONGEST_NAME, value: -1.2345678901234567e-6, site: LONGEST_NAME, how: 'questionnaire' },
  sync: { key: 'id', fingerprint: 'fields-and-time', shard: 'month', conflict: 'laterWins', tombstones: true, send: 'settle' },
});

export const MEASURE_UNITS = ['steps', 'points'] as const;
/** What one value covers: the measurement's day, or the week that ends on it. */
export const MEASURE_COVERS = ['day', 'week'] as const;

/** What `content/` says of a measure. */
export interface MeasureDeclaration {
  readonly unit: (typeof MEASURE_UNITS)[number];
  readonly covers: (typeof MEASURE_COVERS)[number];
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
