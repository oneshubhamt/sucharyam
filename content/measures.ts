/**
 * Every measure the app can record, declared once (DATA §1; DECISIONS, 16 Dec 2026). Its id is what a
 * measurement stores, so an id is never renamed or used again. Its name on screen is in the word list.
 */

import type { MeasureDeclaration } from '../source/domain/measurement.ts';

export const MEASURES = {
  pain: {
    unit: 'points',
    covers: 'day',
    min: 0,
    max: 10,
    whole: true,
    better: 'lower',
    // Asked of every patient, so not one a setup turns on.
    optionalLog: false,
    source:
      'The Numeric Pain Rating Scale, 0 for no pain and 10 for the worst imaginable, once a day (the owner’s sister, by the ' +
      'owner, 22 Dec 2026; RESEARCH §2). Its exact question is hers to give.',
  },
  'weekly-steps': {
    unit: 'steps',
    covers: 'week',
    min: 0,
    max: 350_000,
    whole: true,
    better: 'higher',
    optionalLog: true,
    source:
      'An optional log of the study (owner, 16 Dec 2026; RESEARCH §2). The bound is our own check for a slipped digit: ' +
      '50,000 steps a day for seven days, far beyond anyone waiting for a knee replacement. A week is Monday to Sunday, recorded on the Sunday it ends on.',
  },
} as const satisfies Readonly<Record<string, MeasureDeclaration>>;

export type MeasureId = keyof typeof MEASURES;

/** The measures a study's setup can turn on. */
export type OptionalLog = { readonly [K in MeasureId]: (typeof MEASURES)[K]['optionalLog'] extends true ? K : never }[MeasureId];

/** Every measure, in the order declared above. */
export const MEASURE_IDS: readonly MeasureId[] = Object.keys(MEASURES).filter((id): id is MeasureId => Object.hasOwn(MEASURES, id));

export function measureOf(id: MeasureId): MeasureDeclaration {
  return MEASURES[id];
}
