/**
 * The files a person's phone makes (SECURITY §4): a saved copy of everything for the family, and for a study the file that
 * only its researcher opens. Each is made from the database as it stands at one moment. If something in it is from a newer
 * version of the app, no file is made: what it is cannot be told here, so nor could what the file leaves out.
 */

import { MEASURE_IDS, measureOf } from '../../content/measures.ts';
import { COPY_CODE_KIND, type CopyCode } from '../domain/copy-code.ts';
import { EDITION } from '../domain/edition.ts';
import { latestOf, type Envelope } from '../domain/envelope.ts';
import { EXERCISE_SESSION } from '../domain/exercise-session.ts';
import { readKind, type KindDeclaration } from '../domain/kinds.ts';
import { MEASUREMENT } from '../domain/measurement.ts';
import { itemOfOccurrence } from '../domain/occurrence.ts';
import { StorageRefused, type Command, type Everything, type PersonStore, type StoragePort } from '../domain/store.ts';
import { spanOf, type Asked, type SessionEntry, type StudyExport } from '../domain/study-export.ts';
import { STUDY_SETUP, type StudyReading } from '../domain/study-setup.ts';
import { instantText, type IsoDay } from '../domain/time.ts';
import { exerciseOf, planOf } from './library.ts';
import { readOnly } from './only-one.ts';

/**
 * Which file a phone makes: the study's where it is set up for one, whose patients get no saved copy (PLAN §14), and
 * otherwise, on the family's copy of the app, the saved copy. `null`: none, while the setup is missing or cannot be read.
 */
export function fileOf({ setup, held }: StudyReading): 'study' | 'copy' | null {
  if (held) return null;
  return setup !== null ? 'study' : bringsBack ? 'copy' : null;
}

/** Whether this copy of the app saves and brings back copies: the family's does, the study's does not. */
export const bringsBack: boolean = EDITION.id === 'family';

/** Whether the researcher's key is in this copy of the app, without which no study file can be made. */
export const hasStudyKey: boolean = EDITION.studyKeys.length > 0;

/** A file ready to be handed to the phone. Its name says only the app's, the day and, for a study, the check number. */
export interface MadeFile {
  readonly name: string;
  readonly text: string;
  /** How many entries could not be read, and so are not in it. */
  readonly leftOut: number;
}
export interface MadeExport extends MadeFile {
  readonly check: string;
  readonly content: Pick<StudyExport, 'code' | 'count' | 'first' | 'last'>;
}

const fileName = (...parts: readonly string[]): string => `${[EDITION.name, ...parts].join('-')}.txt`;

/** Everything here, where a file can be made of it. */
export async function readable(person: PersonStore): Promise<Everything> {
  const all = await person.everything();
  if (all.held.some(({ why }) => why !== 'unreadable')) throw new StorageRefused('held', 'Something here is from a newer version of the app, so no file was made.');
  return all;
}

const ofKind = <E extends Envelope>(entries: readonly Envelope[], kind: KindDeclaration<E>): readonly E[] =>
  entries.filter((entry) => entry.kind === kind.kind).map((entry) => readKind(kind, entry)).flatMap((reading) => (reading.status === 'read' ? [reading.entry] : []));

/** The code of a person's saved copies, or null until the first is made. */
export const readCopyCode = async (person: PersonStore): Promise<CopyCode | null> => (await person.read(async (tx) => readOnly(tx, COPY_CODE_KIND))).entry?.code ?? null;

/**
 * Keeps `code` as the person's, unless they have one already: a code that was written down is never changed. One that is
 * damaged is no reason to save no copy, and gets a new one beside it; one from a newer version is, and has refused the
 * file before this runs (`readable`).
 */
export const keepCopyCode = (code: CopyCode): Command<CopyCode> => ({
  name: 'keep code',
  run: async (tx) => {
    const { entry } = await readOnly(tx, COPY_CODE_KIND);
    return (entry ?? tx.create(COPY_CODE_KIND, { code })).code;
  },
});

/** Everything about the person, locked with their code. */
export async function makeCopy(storage: StoragePort, person: PersonStore, code: CopyCode, now: Temporal.Instant, day: IsoDay): Promise<MadeFile> {
  const { records, facts, settings, held } = await readable(person);
  const { text } = await storage.files.lockCopy({ saved: instantText(now), leftOut: held.length, records, facts, settings }, code);
  return { name: fileName(day), text, leftOut: held.length };
}

/** What the plans asked for in these sessions, as the library has it. A plan it does not have is left out: the sessions still name it. */
function askedIn(sessions: readonly SessionEntry[]): readonly Asked[] {
  const asked = new Map<string, Asked>();
  for (const { plan: { id, version }, occ } of sessions) {
    const item = itemOfOccurrence(occ);
    const key = `${id} ${String(version)} ${item}`;
    const levels = planOf(id, version)?.levels ?? [];
    const at = levels.findIndex((items) => items.some((one) => one.id === item));
    const planned = levels[at]?.find((one) => one.id === item);
    const shown = planned === undefined ? undefined : exerciseOf(planned.exercise.id, planned.exercise.version);
    if (planned === undefined || shown === undefined || asked.has(key)) continue;
    const { slot, exercise, dose: { sets, each } } = planned;
    asked.set(key, { plan: { id, version }, item, level: at + 1, slot, exercise, name: shown.name.en, component: shown.kind, unit: shown.dose, sets, each });
  }
  return [...asked.values()];
}

/** The study's file, sealed to the researcher's keys. */
export async function makeExport(storage: StoragePort, person: PersonStore, keys: readonly string[], now: Temporal.Instant, day: IsoDay): Promise<MadeExport> {
  const { records, facts, held, counter } = await readable(person);
  const setup = latestOf(ofKind(records, STUDY_SETUP));
  if (setup === null) throw new Error('This phone is not set up for a study.');
  const sessions = ofKind(facts, EXERCISE_SESSION);
  const span = spanOf(sessions);
  const content: StudyExport = {
    code: setup.code,
    phone: person.device,
    person: person.profile,
    number: counter,
    made: instantText(now),
    day,
    unread: held.length,
    asked: askedIn(sessions),
    measures: MEASURE_IDS.map((id) => ({ id, unit: measureOf(id).unit, covers: measureOf(id).covers })),
    sessions,
    measurements: ofKind(facts, MEASUREMENT),
    ...span,
  };
  const { text, check } = await storage.files.sealExport(content, keys);
  return { name: fileName(day, check), text, check, leftOut: held.length, content: { code: setup.code, ...span } };
}
