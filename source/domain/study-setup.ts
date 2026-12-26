/**
 * The study setup on a patient's phone (RESEARCH §2–3): the study's own code for them, the operation
 * date if the programme is timed to it, and which optional logs are on. One record per person.
 *
 * It holds nothing that says who the patient is. A code's form refuses the slips that would: a name (a
 * code has a digit in it), and a phone or hospital number (too many digits).
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, list, optional, type Decoded } from './codec.ts';
import { declareRecord } from './kinds.ts';
import { MEASURE_ID_CODEC } from './measurement.ts';
import { ISO_DAY_CODEC } from './time.ts';

declare const STUDY_CODE: unique symbol;
/** A code checked to have the form of one. */
export type StudyCode = string & { readonly [STUDY_CODE]: true };

const CODE_FORM = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/u;

/** What a spreadsheet takes for a date: DEC-12, 12-MAY, JAN2026. */
const MONTH_FORM =
  /^(?:\d+-?)?(?:JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUNE?|JULY?|AUG(?:UST)?|SEPT?(?:EMBER)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)(?:-?\d+)*$/u;

export function isStudyCode(value: unknown): value is StudyCode {
  if (typeof value !== 'string' || value.length > PRODUCTION_LIMITS.studyCodeMaxChars || !CODE_FORM.test(value)) return false;
  // A spreadsheet would read 007 as 7, 1E5 as 100000 and 1-2 as a date.
  if (!/[A-Z]/u.test(value) || !Number.isNaN(Number(value)) || MONTH_FORM.test(value)) return false;
  const digits = value.replace(/\D/gu, '').length;
  return digits >= 1 && digits <= PRODUCTION_LIMITS.studyCodeMaxDigits;
}

export const STUDY_SETUP = declareRecord({
  kind: 'study-setup',
  format: FORMAT_LEDGER.kinds['study-setup'],
  fields: {
    code: guarded(isStudyCode, 'is not a study code'),
    operationDay: optional(ISO_DAY_CODEC),
    /** The optional logs that are on, by measure. */
    logs: list(MEASURE_ID_CODEC, PRODUCTION_LIMITS.studyLogsMax),
  },
  // One record for each person, so room for the longest costs nothing that matters: whether there is an operation date, and
  // which logs are on, does not show.
  longest: {
    code: `${'A'.repeat(PRODUCTION_LIMITS.studyCodeMaxChars - 1)}1`,
    operationDay: '2000-01-01',
    logs: Array.from({ length: PRODUCTION_LIMITS.studyLogsMax }, () => 'x'.repeat(PRODUCTION_LIMITS.libraryIdMaxChars)),
  },
  onePer: [],
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: true, send: 'settle' },
});

export type StudySetupEntry = Decoded<typeof STUDY_SETUP.entry>;
export type StudySetup = Decoded<typeof STUDY_SETUP.content>;

/** What reading the setup found. Unknown is not empty (data rule 1): `held` says one is there that cannot be read. */
export interface StudyReading {
  readonly setup: StudySetupEntry | null;
  readonly held: boolean;
}
