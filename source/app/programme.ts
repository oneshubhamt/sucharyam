/**
 * A person's programme (PLAN §9; RESEARCH §2): giving it and moving it on, behind the door, and recording what was made
 * of each occurrence and the day's pain. Each answer is one fact, corrected in place, so an occurrence never has two.
 */

import { measureOf, type MeasureId } from '../../content/measures.ts';
import { lastWeek, weekUpTo } from '../core/programme.ts';
import { latestOf } from '../domain/envelope.ts';
import { EXERCISE_SESSION, type SessionState } from '../domain/exercise-session.ts';
import type { Decoded } from '../domain/codec.ts';
import { MEASUREMENT } from '../domain/measurement.ts';
import type { LibraryVersion } from '../domain/plan.ts';
import { PROGRAMME, type Programme } from '../domain/programme.ts';
import { StorageRefused, type Command, type ReadTx, type WriteTx } from '../domain/store.ts';
import type { IsoDay } from '../domain/time.ts';
import { readOnly, removeOnly, saveOnly } from './only-one.ts';

type SessionEntry = Decoded<typeof EXERCISE_SESSION.entry>;
type MeasurementEntry = Decoded<typeof MEASUREMENT.entry>;

/** What a screen shows of an answer, and of a measure: what is not saved yet has no more. */
export type GivenAnswer = Pick<SessionEntry, 'occ' | 'day' | 'state' | 'did' | 'pain' | 'supervised'>;
type GivenMeasure = Pick<MeasurementEntry, 'value'>;

export const NO_PROGRAMME: ProgrammeReading = { programme: null, week: [], pain: null, steps: null, held: false };

export interface ProgrammeReading {
  readonly programme: Programme | null;
  /** The answers of this week, up to today. */
  readonly week: readonly GivenAnswer[];
  /** Today's pain on the 0 to 10 scale, if it was given. */
  readonly pain: GivenMeasure | null;
  /** The steps walked last week, if they were given. */
  readonly steps: GivenMeasure | null;
  /** Something of it is in a format this version cannot read: what is shown is not the whole story. */
  readonly held: boolean;
}

const measuredOn = async (tx: ReadTx, measure: MeasureId, day: IsoDay): Promise<{ readonly entry: MeasurementEntry | null; readonly held: number }> => {
  const { entries, held } = await tx.list(MEASUREMENT, { day });
  return { entry: latestOf(entries.filter((entry) => entry.measure === measure)), held };
};

export async function readProgramme(tx: ReadTx, today: IsoDay): Promise<StoredProgramme> {
  const { entry, held } = await readOnly(tx, PROGRAMME);
  const days = await Promise.all(weekUpTo(today).map(async (day) => tx.list(EXERCISE_SESSION, { day })));
  const [pain, steps] = [await measuredOn(tx, 'pain', today), await measuredOn(tx, 'weekly-steps', lastWeek(today).last)];
  return {
    programme: entry,
    week: days.flatMap(({ entries }) => entries),
    pain: pain.entry,
    steps: steps.entry,
    held: held || pain.held > 0 || steps.held > 0 || days.some((listed) => listed.held > 0),
  };
}

/** The same as it is stored, with everything about each answer. */
export interface StoredProgramme extends ProgrammeReading {
  readonly week: readonly SessionEntry[];
}

/** A change to what a person said: how it is saved, and how the programme looks at once, before it is. */
export interface Saying extends Command<void> {
  readonly shown: (now: ProgrammeReading) => ProgrammeReading;
}

/** Puts a person on a programme, or on another level of it. */
export const saveProgramme = (programme: Programme): Command<void> => ({ name: 'save programme', run: async (tx) => saveOnly(tx, PROGRAMME, programme) });

/** Moves the person one level on or back, from the level they are on as it is stored now. */
export function changeLevel(direction: -1 | 1, levels: number): Command<void> {
  return {
    name: 'change level',
    run: async (tx) => {
      const { entry } = await readOnly(tx, PROGRAMME);
      if (entry === null) return;
      const { plan, level, from } = entry;
      await saveOnly(tx, PROGRAMME, { plan, level: Math.min(levels, Math.max(1, level + direction)), from });
    },
  };
}

/** Takes the programme away. What was recorded of it stays. */
export const removeProgramme = (): Command<void> => ({ name: 'remove programme', run: async (tx) => removeOnly(tx, PROGRAMME) });

/** What a person says of one occurrence just now; what they said of it before stays. `did` is null when they cannot recall how much. */
export interface Said {
  readonly state?: SessionState;
  readonly did?: { readonly sets: number } | null;
  readonly pain?: number;
}

/** The whole answer once this is said too, or null while nobody has said whether it was done. How much belongs to "partly" only; a pain, and that it was supervised, to an exercise that was done. */
function saidToo(seen: GivenAnswer | null, said: Said): Pick<GivenAnswer, 'state' | 'did' | 'pain' | 'supervised'> | null {
  const state = said.state ?? seen?.state;
  if (state === undefined) return null;
  if (state === 'not-today') return { state };
  const did = said.did === undefined ? seen?.did : said.did;
  const pain = said.pain ?? seen?.pain;
  return {
    state,
    ...(state !== 'partly' || did === undefined || did === null ? {} : { did }),
    ...(pain === undefined ? {} : { pain }),
    ...(seen?.supervised === true ? { supervised: seen.supervised } : {}),
  };
}

/** The occurrence it is said of, and what was shown. */
export interface Shown {
  readonly occ: string;
  readonly day: IsoDay;
  readonly plan: LibraryVersion;
  readonly exercise: LibraryVersion;
}

async function answersOn(tx: WriteTx, day: IsoDay): Promise<readonly SessionEntry[]> {
  const { entries, held } = await tx.list(EXERCISE_SESSION, { day });
  if (held > 0) throw new StorageRefused('held', 'An answer of this day is in a format this version cannot read.');
  return entries;
}

const answerTo = async (tx: WriteTx, { occ, day }: Pick<Shown, 'occ' | 'day'>): Promise<SessionEntry | null> => latestOf((await answersOn(tx, day)).filter((entry) => entry.occ === occ));

const versionOnly = ({ id, version }: LibraryVersion): LibraryVersion => ({ id, version });

/** Records what was said of an occurrence. */
export function recordAnswer({ occ, day, plan, exercise }: Shown, said: Said): Saying {
  return {
    name: 'record exercise',
    run: async (tx) => {
      const seen = await answerTo(tx, { occ, day });
      const answer = saidToo(seen, said);
      if (answer === null) return;
      // When it was done stays, unless only now it was, or was not after all.
      const at = seen === null || (seen.state === 'not-today') !== (answer.state === 'not-today') ? tx.now : seen.at;
      const content = { ...answer, occ, day, at, plan: versionOnly(plan), exercise: versionOnly(exercise) };
      if (seen === null) tx.create(EXERCISE_SESSION, content);
      else await tx.replace(EXERCISE_SESSION, seen, content);
    },
    shown: (now) => {
      const answer = saidToo(now.week.find((one) => one.occ === occ) ?? null, said);
      return answer === null ? now : { ...now, week: [...now.week.filter((one) => one.occ !== occ), { ...answer, occ, day }] };
    },
  };
}

/** Takes back what was said of an occurrence: it is open again. */
export function takeBackAnswer(of: Pick<Shown, 'occ' | 'day'>): Saying {
  return {
    name: 'take back exercise',
    run: async (tx) => {
      const seen = await answerTo(tx, of);
      if (seen !== null) await tx.remove(EXERCISE_SESSION, seen);
    },
    shown: (now) => ({ ...now, week: now.week.filter(({ occ }) => occ !== of.occ) }),
  };
}

/** What was done on a day, all of it or partly: what can have been supervised. */
export const doneOn = <A extends GivenAnswer>(answers: readonly A[], day: IsoDay): readonly A[] => answers.filter((answer) => answer.day === day && answer.state !== 'not-today');

/** Marks every exercise done on a day as supervised, or none of them. */
export function markSupervised(day: IsoDay, supervised: boolean): Command<void> {
  return {
    name: 'mark supervised',
    run: async (tx) => {
      for (const entry of doneOn(await answersOn(tx, day), day)) {
        const { occ, at, plan, exercise, state, did, pain } = entry;
        const content = { occ, day, at, plan, exercise, state, ...(did === undefined ? {} : { did }), ...(pain === undefined ? {} : { pain }), ...(supervised ? { supervised } : {}) };
        await tx.replace(EXERCISE_SESSION, entry, content);
      }
    },
  };
}

/** Whether a measure can have this value; one it cannot is a slip of the finger. */
export function canBe(measure: MeasureId, value: number): boolean {
  const { min, max, whole } = measureOf(measure);
  return value >= min && value <= max && (!whole || Number.isInteger(value));
}

/** The measures a programme asks for, each with its place in what is read of it. */
const ASKED = { pain: 'pain', 'weekly-steps': 'steps' } as const satisfies Partial<Record<MeasureId, keyof ProgrammeReading>>;

/** Records a measure's value for a day, in place of an earlier one for it; null takes that one away, and leaves a gap. */
export function recordMeasure(measure: keyof typeof ASKED, value: number | null, day: IsoDay): Saying {
  return {
    name: `record ${measure}`,
    run: async (tx) => {
      if (value !== null && !canBe(measure, value)) throw new StorageRefused('invalid', `That is not a value ${measure} can have.`);
      const { entry, held } = await measuredOn(tx, measure, day);
      if (held > 0) throw new StorageRefused('held', 'A measurement of this day is in a format this version cannot read.');
      if (value === null) {
        if (entry !== null) await tx.remove(MEASUREMENT, entry);
        return;
      }
      const content = { measure, value, day, at: entry?.at ?? tx.now, how: 'entered' as const };
      if (entry === null) tx.create(MEASUREMENT, content);
      else await tx.replace(MEASUREMENT, entry, content);
    },
    shown: (now) => ({ ...now, [ASKED[measure]]: value === null ? null : { value } }),
  };
}
