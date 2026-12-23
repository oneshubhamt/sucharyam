/**
 * What a programme asks for on a day, and what was made of it (PLAN §9): worked out from the plan, the person's
 * programme and what they recorded, never stored.
 */

import { mayBePrescribed, type Exercise } from '../domain/exercise.ts';
import type { SessionState } from '../domain/exercise-session.ts';
import { itemOfOccurrence, occurrenceKey } from '../domain/occurrence.ts';
import type { Dose, Plan, PlanItem } from '../domain/plan.ts';
import type { Programme } from '../domain/programme.ts';
import { dayText, type IsoDay } from '../domain/time.ts';
import { daysBetween } from './day.ts';

/** What is read of a session. */
export interface Answer {
  readonly occ: string;
  readonly day: IsoDay;
  readonly state: SessionState;
}

export interface Occurrence<A extends Answer = Answer> {
  readonly occ: string;
  readonly item: PlanItem;
  /** What the person said of it, or null while they have not. */
  readonly answer: A | null;
}

export type ProgrammeDay<A extends Answer = Answer> =
  | { readonly phase: 'before'; readonly from: IsoDay }
  /** The operation's day and after: exercises for before it are not asked for any more. */
  | { readonly phase: 'over' }
  /** Nothing is due on a rest day. */
  | { readonly phase: 'on'; readonly due: readonly Occurrence<A>[]; readonly next: Occurrence<A> | null };

const weekdayOf = (day: IsoDay): number => Temporal.PlainDate.from(day).dayOfWeek;

/** The days of the week `day` is in, from its Monday to `day` itself. */
export function weekUpTo(day: IsoDay): readonly IsoDay[] {
  const date = Temporal.PlainDate.from(day);
  return Array.from({ length: date.dayOfWeek }, (_, index) => dayText(date.subtract({ days: date.dayOfWeek - 1 - index })));
}

/** The last whole week before `day`'s own, Monday to Sunday. */
export function lastWeek(day: IsoDay): { readonly first: IsoDay; readonly last: IsoDay } {
  const date = Temporal.PlainDate.from(day);
  const last = date.subtract({ days: date.dayOfWeek });
  return { first: dayText(last.subtract({ days: 6 })), last: dayText(last) };
}

/** The exercises of a level, or none for a level the plan does not have. */
export const itemsAt = (plan: Plan, level: number): readonly PlanItem[] => plan.levels[level - 1] ?? [];

function isDue({ id, repeat }: PlanItem, from: IsoDay, day: IsoDay, week: readonly Answer[]): boolean {
  if ('every' in repeat) return daysBetween(from, day) % repeat.every === 0;
  if ('weekdays' in repeat) return repeat.weekdays.some((weekday) => weekday === weekdayOf(day));
  // Partly counts as kept: they did it.
  const kept = week.filter((answer) => answer.day !== day && answer.state !== 'not-today' && itemOfOccurrence(answer.occ) === id);
  return kept.length < repeat.timesAWeek;
}

/** The programme's `day`, from what was recorded in its week (`weekUpTo`). */
export function programmeDay<A extends Answer>(plan: Plan, { level, from }: Programme, day: IsoDay, week: readonly A[], operationDay?: IsoDay): ProgrammeDay<A> {
  if (operationDay !== undefined && day >= operationDay) return { phase: 'over' };
  if (day < from) return { phase: 'before', from };
  const due = itemsAt(plan, level)
    .filter((item) => isDue(item, from, day, week))
    .map((item) => {
      const occ = occurrenceKey(item.id, day, item.slot);
      return { occ, item, answer: week.find((answer) => answer.occ === occ) ?? null };
    });
  return { phase: 'on', due, next: due.find(({ answer }) => answer === null) ?? null };
}

/**
 * Whether a plan may be given to anyone (owner, 22 Dec 2026): a physiotherapist has checked every exercise in it, and
 * what to do when the pain is bad is written.
 */
export function mayBeGiven(plan: Plan, exerciseOf: (id: string, version: number) => Exercise | undefined): boolean {
  const shown = plan.levels.flat().map(({ exercise }) => exerciseOf(exercise.id, exercise.version));
  return plan.badPain.written !== null && shown.every((exercise) => exercise !== undefined && mayBePrescribed(exercise));
}

/** How many sets "partly" can have been: fewer than were asked for. With one set there is nothing to count, so it is not asked. */
export const partlySets = ({ sets }: Dose): readonly number[] => Array.from({ length: sets - 1 }, (_, index) => index + 1);
