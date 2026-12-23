import type { Plan, PlanItem } from '../../source/domain/plan.ts';

/** At first one set of each on every day, for the bed or a chair (docs/PREHAB_DRAFT.md). */
const daily = (id: string, exercise: string, sets: number, each: number): PlanItem => ({ id, slot: 'any-time', exercise: { id: exercise, version: 1 }, dose: { sets, each }, repeat: { every: 1 } });
/** The strength work, with a day's rest between (docs/PREHAB_DRAFT.md). */
const threeDays = (id: string, exercise: string, sets: number, each: number): PlanItem => ({ ...daily(id, exercise, sets, each), repeat: { weekdays: [1, 3, 5] } });

/**
 * A stand-in for the study's programme, from the draft in docs/PREHAB_DRAFT.md and only with exercises already drawn. The
 * owner's sister decides the exercises, the doses, the levels and the words for bad pain (docs/LEDGER.md); until then
 * nobody can be given it (`mayBeGiven`), and it is there to build and try the screens with. Of her five components
 * (docs/RESEARCH.md) it holds two so far, range of motion and strengthening; the others join as they are drawn.
 */
export const BEFORE_SURGERY: Plan = {
  id: 'before-surgery',
  version: 1,
  name: { en: 'Before knee surgery', hi: 'घुटने के ऑपरेशन से पहले', kn: 'ಮೊಣಕಾಲಿನ ಆಪರೇಷನ್‌ಗೆ ಮೊದಲು' },
  by: 'A draft with the app, for a physiotherapist to correct',
  levels: [
    [daily('ankle-pumps', 'ankle-pumps', 1, 20), daily('thigh-squeeze', 'quad-set', 2, 10), daily('heel-slide', 'heel-slide', 2, 10), threeDays('knee-straightening', 'seated-knee-extension', 3, 10)],
    [daily('thigh-squeeze-2', 'quad-set', 3, 10), daily('heel-slide-2', 'heel-slide', 2, 10), threeDays('bridge', 'bridge', 2, 8), threeDays('sit-to-stand', 'sit-to-stand-with-hands', 2, 5), threeDays('heel-raise', 'heel-raise', 2, 10)],
  ],
  badPain: { from: 7, message: { en: 'The physiotherapist’s words go here: what to do now, and whom to call.' }, written: null },
};
