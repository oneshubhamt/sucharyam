/**
 * The shape of a plan written for someone else (PLAN §9; RESEARCH §2): a patient's exercises before surgery, or the
 * owner's mother's. It says which exercises, how much of each, when, and at which level. Plans live in
 * `content/plans/`, by id and version like the exercises they name; a phone keeps only which one its person is
 * on (`programme.ts`). Foods, and more than one choice for a slot, join in phase 2.
 */

import type { Words } from './exercise.ts';

/** A thing in the library, at one version. */
export interface LibraryVersion {
  readonly id: string;
  readonly version: number;
}

/** When in the day. The names are stored in what a person records, so one is never renamed. */
export const SLOTS = ['any-time', 'morning', 'afternoon', 'evening'] as const;
export type SlotId = (typeof SLOTS)[number];

/** Monday is 1 and Sunday 7, as in the calendar standard. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Repeat =
  /** Every so many days from the day the programme starts: 1 is every day. */
  | { readonly every: number }
  | { readonly weekdays: readonly Weekday[] }
  /** So many times in a week, Monday to Sunday, whenever it suits: offered each day until it is kept that often. */
  | { readonly timesAWeek: number };

export interface Dose {
  readonly sets: number;
  /** What each set holds, in the exercise's own unit (`DOSE_TYPES`: repetitions, seconds or metres). */
  readonly each: number;
}

export interface PlanItem {
  /** Lowercase words joined by hyphens, once in the whole plan: what is recorded names it. Never used again for another exercise. */
  readonly id: string;
  readonly slot: SlotId;
  readonly exercise: LibraryVersion;
  readonly dose: Dose;
  readonly repeat: Repeat;
}

export interface Plan extends LibraryVersion {
  readonly name: Words;
  /** Who wrote it, for whoever gives it. */
  readonly by: string;
  /** The first is where everyone starts. Only the person who gave the programme moves someone on. */
  readonly levels: readonly (readonly PlanItem[])[];
  /**
   * What to do when the pain is bad, in the words of the owner's sister, and the number of the 0 to 10 scale it shows
   * from (after the worst of the three faces it always shows). The app never makes one up (PLAN §10).
   */
  readonly badPain: {
    readonly from: number;
    readonly message: Words;
    /** Who wrote it and when, or null while it is a stand-in: then nobody can be given the plan (`mayBeGiven`). */
    readonly written: { readonly by: string; readonly on: string } | null;
  };
}
