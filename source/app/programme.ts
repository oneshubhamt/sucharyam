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

export type SessionEntry = Decoded<typeof EXERCISE_SESSION.entry>;
export type MeasurementEntry = Decoded<typeof MEASUREMENT.entry>;

export const NO_PROGRAMME: ProgrammeReading = { programme: null, week: [], pain: null, steps: null, held: false };

export interface ProgrammeReading {
  readonly programme: Programme | null;
  /** The answers of this week, up to today. */
  readonly week: readonly SessionEntry[];
  /** Today's pain on the 0 to 10 scale, if it was given. */
  readonly pain: MeasurementEntry | null;
  /** The steps walked last week, if they were given. */
  readonly steps: MeasurementEntry | null;
  /** Something of it is in a format this version cannot read: what is shown is not the whole story. */
  readonly held: boolean;
}

const measuredOn = async (tx: ReadTx, measure: MeasureId, day: IsoDay): Promise<{ readonly entry: MeasurementEntry | null; readonly held: number }> => {
  const { entries, held } = await tx.list(MEASUREMENT, { day });
  return { entry: latestOf(entries.filter((entry) => entry.measure === measure)), held };
};

export async function readProgramme(tx: ReadTx, today: IsoDay): Promise<ProgrammeReading> {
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

/** What a person says of one occurrence. */
export interface Said {
  readonly state: SessionState;
  readonly did?: { readonly sets: number };
  readonly pain?: number;
}

/** The occurrence it is said of, and what was shown. */
export interface Shown {
  readonly occ: string;
  readonly day: IsoDay;
  readonly plan: LibraryVersion;
  readonly exercise: LibraryVersion;
}

async function answerTo(tx: WriteTx, { occ, day }: Pick<Shown, 'occ' | 'day'>): Promise<SessionEntry | null> {
  const { entries, held } = await tx.list(EXERCISE_SESSION, { day });
  if (held > 0) throw new StorageRefused('held', 'An answer of this day is in a format this version cannot read.');
  return latestOf(entries.filter((entry) => entry.occ === occ));
}

const versionOnly = ({ id, version }: LibraryVersion): LibraryVersion => ({ id, version });

/** Records what was said of an occurrence, in place of what was said before. */
export function recordAnswer(shown: Shown, said: Said): Command<void> {
  return {
    name: 'record exercise',
    run: async (tx) => {
      const { occ, day, plan, exercise } = shown;
      const seen = await answerTo(tx, shown);
      // A correction keeps when it was done, and that it was supervised.
      const content = { ...said, ...(seen?.supervised === true ? { supervised: seen.supervised } : {}), occ, day, at: seen?.at ?? tx.now, plan: versionOnly(plan), exercise: versionOnly(exercise) };
      if (seen === null) tx.create(EXERCISE_SESSION, content);
      else await tx.replace(EXERCISE_SESSION, seen, content);
    },
  };
}

/** Takes back what was said of an occurrence: it is open again. */
export function takeBackAnswer(of: Pick<Shown, 'occ' | 'day'>): Command<void> {
  return {
    name: 'take back exercise',
    run: async (tx) => {
      const seen = await answerTo(tx, of);
      if (seen !== null) await tx.remove(EXERCISE_SESSION, seen);
    },
  };
}

/** Marks every exercise answered on a day as supervised, or none of them. */
export function markSupervised(day: IsoDay, supervised: boolean): Command<void> {
  return {
    name: 'mark supervised',
    run: async (tx) => {
      const { entries, held } = await tx.list(EXERCISE_SESSION, { day });
      if (held > 0) throw new StorageRefused('held', 'An answer of this day is in a format this version cannot read.');
      for (const entry of entries) {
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

/** Records a measure's value for a day, in place of an earlier one for it. */
export function recordMeasure(measure: MeasureId, value: number, day: IsoDay): Command<void> {
  return {
    name: `record ${measure}`,
    run: async (tx) => {
      if (!canBe(measure, value)) throw new StorageRefused('invalid', `That is not a value ${measure} can have.`);
      const { entry, held } = await measuredOn(tx, measure, day);
      if (held > 0) throw new StorageRefused('held', 'A measurement of this day is in a format this version cannot read.');
      const content = { measure, value, day, at: entry?.at ?? tx.now, how: 'entered' as const };
      if (entry === null) tx.create(MEASUREMENT, content);
      else await tx.replace(MEASUREMENT, entry, content);
    },
  };
}
