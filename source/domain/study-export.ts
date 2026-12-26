/**
 * What a study's file holds (RESEARCH §2; SECURITY §4), for the researcher alone: the study's code for the patient, each
 * session and measurement as it was stored, and what the plan asked for in each, so that the file can be understood without
 * the app. No name, and not the operation's date.
 *
 * Whose phone it came from, its number and what it counts stand beside the sessions, so that a mix-up shows.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, list, object, oneOf, optional, text, wholeNumber, type Decoded } from './codec.ts';
import { DEVICE_ID_CODEC } from './device-id.ts';
import { DOSE_TYPES, EXERCISE_KINDS } from './exercise.ts';
import { EXERCISE_SESSION } from './exercise-session.ts';
import type { FileReading } from './file-outline.ts';
import { readKind } from './kinds.ts';
import { isLibraryId, LIBRARY_VERSION_CODEC } from './library-id.ts';
import { MEASURE_COVERS, MEASURE_ID_CODEC, MEASURE_UNITS, MEASUREMENT } from './measurement.ts';
import { SLOTS } from './plan.ts';
import { PROFILE_ID_CODEC } from './profile-id.ts';
import { ENTRIES, readEntries } from './saved-person.ts';
import { isStudyCode } from './study-setup.ts';
import { ISO_DAY_CODEC, ISO_INSTANT_CODEC, type IsoDay } from './time.ts';

export type SessionEntry = Decoded<typeof EXERCISE_SESSION.entry>;
export type MeasurementEntry = Decoded<typeof MEASUREMENT.entry>;

/** What one item of a plan asked for, and of which exercise. */
const ASKED = object({
  plan: LIBRARY_VERSION_CODEC,
  item: guarded(isLibraryId, 'is not an item of a plan'),
  level: wholeNumber(1, PRODUCTION_LIMITS.planLevelsMax),
  slot: oneOf(SLOTS),
  exercise: LIBRARY_VERSION_CODEC,
  name: text(1, PRODUCTION_LIMITS.exerciseNameMaxChars),
  /** Which of the programme's components it belongs to. */
  component: oneOf(EXERCISE_KINDS),
  unit: oneOf(DOSE_TYPES),
  sets: wholeNumber(1, PRODUCTION_LIMITS.sessionSetsMax),
  each: wholeNumber(1, PRODUCTION_LIMITS.sessionEachMax),
});
export type Asked = Decoded<typeof ASKED>;

/** What a measure of the app is: its unit, and whether a value is of its day or of the week that ends on it. */
const MEASURE = object({ id: MEASURE_ID_CODEC, unit: oneOf(MEASURE_UNITS), covers: oneOf(MEASURE_COVERS) });

const CONTENT = object({
  code: guarded(isStudyCode, 'is not a study code'),
  phone: DEVICE_ID_CODEC,
  /** The random id of the patient's records on that phone, which are begun anew if its data is cleared or it goes to someone else. */
  person: PROFILE_ID_CODEC,
  /** Higher in every later file from the same phone: how many times it has saved. */
  number: wholeNumber(1, Number.MAX_SAFE_INTEGER),
  made: ISO_INSTANT_CODEC,
  /** The day it was made, for the patient: later answers can still change that day's, not an earlier one's. */
  day: ISO_DAY_CODEC,
  /** How many entries the phone could not read, and so are not here. */
  unread: wholeNumber(0, PRODUCTION_LIMITS.fileEntriesMax),
  asked: list(ASKED, PRODUCTION_LIMITS.fileEntriesMax),
  measures: list(MEASURE, PRODUCTION_LIMITS.studyLogsMax),
  sessions: ENTRIES,
  measurements: ENTRIES,
  /** How many sessions there are, and the first and last day of any: they must agree with the sessions themselves. */
  count: wholeNumber(0, PRODUCTION_LIMITS.fileEntriesMax),
  first: optional(ISO_DAY_CODEC),
  last: optional(ISO_DAY_CODEC),
});

export interface StudyExport extends Omit<Decoded<typeof CONTENT>, 'sessions' | 'measurements'> {
  readonly sessions: readonly SessionEntry[];
  readonly measurements: readonly MeasurementEntry[];
}

/** The count, and the first and last day, that a file says beside its sessions. */
export function spanOf(sessions: readonly { readonly day: IsoDay }[]): Pick<StudyExport, 'count' | 'first' | 'last'> {
  const days = sessions.map(({ day }) => day).sort();
  const [first, last] = [days[0], days.at(-1)];
  return { count: sessions.length, ...(first === undefined || last === undefined ? {} : { first, last }) };
}

export function readStudyExport(raw: unknown): FileReading<StudyExport> {
  const content = CONTENT.decode(raw, 'export');
  if (!content.ok) return { status: 'damaged' };
  const sessions = readEntries(content.value.sessions, (entry) => readKind(EXERCISE_SESSION, entry));
  if (sessions.status !== 'read') return sessions;
  const measurements = readEntries(content.value.measurements, (entry) => readKind(MEASUREMENT, entry));
  if (measurements.status !== 'read') return measurements;
  const { count, first, last } = spanOf(sessions.value);
  const { value } = content;
  if (count !== value.count || first !== value.first || last !== value.last) return { status: 'damaged' };
  return { status: 'read', value: { ...value, sessions: sessions.value, measurements: measurements.value } };
}
