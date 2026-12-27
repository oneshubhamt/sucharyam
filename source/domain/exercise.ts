/**
 * The shape of an exercise in the library (PLAN §10, "One library"): made once, for the gym,
 * physiotherapy and yoga alike, and shown by the figure's people (`content/figure/showings.ts`).
 * Entries live in `content/exercises/`; `tests/exercises.test.ts` holds each to what it says of itself.
 */

import type { JointAngle } from './figure.ts';
import type { MuscleId } from './muscles.ts';

/** Where browsing can start; never a wall (owner, 16 Dec 2026). The list can grow. */
export const COLLECTIONS = ['gym', 'physio', 'yoga'] as const;
export type Collection = (typeof COLLECTIONS)[number];

export const EXERCISE_KINDS = ['strength', 'cardio', 'yoga', 'mobility', 'balance', 'stretch', 'breathing'] as const;
export type ExerciseKind = (typeof EXERCISE_KINDS)[number];

/** The five components the owner's sister named for her study (RESEARCH §2), in the order a day goes through them. */
export const COMPONENTS = ['mobility', 'strength', 'balance', 'cardio', 'stretch'] as const satisfies readonly ExerciseKind[];
export type Component = (typeof COMPONENTS)[number];

export const POSITIONS = ['chair', 'floor', 'lying', 'standing'] as const;
export type Position = (typeof POSITIONS)[number];

export const EQUIPMENT = ['chair', 'bed', 'counter', 'table', 'towel', 'cloth', 'strap', 'blanket', 'mat', 'step', 'bench', 'dumbbells', 'barbell', 'machine', 'cable', 'band'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

/** How an amount of it is given: `time` in seconds. */
export const DOSE_TYPES = ['reps', 'time', 'minutes', 'distance'] as const;
export type DoseType = (typeof DOSE_TYPES)[number];

/** What to take care over before prescribing it. A plan's checks read these. */
export const PRECAUTIONS = ['balance', 'knee-load', 'hip-load', 'back-load', 'shoulder-load', 'deep-knee-bend', 'deep-hip-bend', 'breath-holding'] as const;
export type Precaution = (typeof PRECAUTIONS)[number];

/**
 * Words in the app's languages. Hindi and Kannada are left out until they have been through the review in
 * docs/LANGUAGE.md; an exercise in anyone's plan needs all three (package S.2a).
 */
export interface Words {
  readonly en: string;
  readonly hi?: string;
  readonly kn?: string;
}

/** The least and most a joint moves through, in degrees (`figure.ts`). */
export type Range = readonly [least: number, most: number];

export interface Source {
  readonly title: string;
  readonly url?: string;
  /** What was taken from it. */
  readonly gives: string;
}

export interface Exercise {
  /** Lowercase words joined by hyphens. Never renamed or used again. */
  readonly id: string;
  /** 1, then one more for each change to a checked exercise. Earlier versions stay in the library. */
  readonly version: number;
  readonly name: Words;
  readonly otherNames: readonly Words[];
  /** What the figure is doing, in one sentence, for a screen reader. */
  readonly description: Words;
  readonly steps: readonly Words[];
  readonly kind: ExerciseKind;
  readonly collections: readonly Collection[];
  /** The hardest working first: tinted most, less and least. */
  readonly muscles: {
    readonly primary: readonly MuscleId[];
    readonly secondary: readonly MuscleId[];
    readonly tertiary: readonly MuscleId[];
  };
  readonly equipment: readonly Equipment[];
  readonly position: Position;
  readonly dose: DoseType;
  readonly precautions: readonly Precaution[];
  /** How it is done, precisely. */
  readonly how: {
    readonly start: Words;
    readonly movement: Words;
    /** The range at each joint that matters; the animation stays inside every one. */
    readonly ranges: Readonly<Partial<Record<JointAngle, Range>>>;
    readonly tempo: Words;
    readonly breathing: Words;
    readonly mistakes: readonly Words[];
    readonly avoid: readonly Words[];
  };
  readonly sources: readonly Source[];
  /** Who checked it and when, or null while nobody has: then the screen says so above it (owner, 26 Dec 2026). */
  readonly checked: { readonly by: string; readonly on: string } | null;
  /** The exercise this one varies; it inherits nothing from it. */
  readonly variantOf?: string;
  /** The movement the figure shows, by its name in `content/figure/showings.ts`: versions that change only words share one. */
  readonly movement: string;
}
