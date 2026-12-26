import type { Plan, PlanItem } from '../../source/domain/plan.ts';

const daily = (id: string, exercise: string, sets: number, each: number): PlanItem => ({ id, slot: 'any-time', exercise: { id: exercise, version: 1 }, dose: { sets, each }, repeat: { every: 1 } });
/** The strength work, with a day's rest between (docs/PREHAB_DRAFT.md). */
const threeDays = (id: string, exercise: string, sets: number, each: number): PlanItem => ({ ...daily(id, exercise, sets, each), repeat: { weekdays: [1, 3, 5] } });

/**
 * A stand-in for the study's programme, from the draft in docs/PREHAB_DRAFT.md, with the exercises that were drawn by 24 Dec 2026. The
 * owner's sister decides the exercises, the doses, the levels and the words for bad pain (docs/LEDGER.md); until then
 * it is there for her to try and correct, and each exercise says that nobody has checked it. Every level holds her five
 * components (docs/RESEARCH.md), and a day goes through them in this order: range of motion, strengthening, balance, the
 * walk, and the stretches while warm.
 */
export const BEFORE_SURGERY: Plan = {
  id: 'before-surgery',
  version: 1,
  name: { en: 'Before knee surgery', hi: 'घुटने के ऑपरेशन से पहले', kn: 'ಮೊಣಕಾಲಿನ ಆಪರೇಷನ್‌ಗೆ ಮೊದಲು' },
  by: 'A draft with the app, for a physiotherapist to correct',
  levels: [
    [
      daily('ankle-pumps', 'ankle-pumps', 1, 20),
      daily('heel-slide', 'heel-slide', 2, 10),
      daily('thigh-squeeze', 'quad-set', 2, 10),
      threeDays('knee-straightening', 'seated-knee-extension', 2, 10),
      daily('balance', 'weight-shift', 1, 10),
      daily('walk', 'walking', 1, 5),
      daily('thigh-stretch', 'seated-hamstring-stretch', 2, 20),
    ],
    [
      daily('heel-slide-2', 'heel-slide', 2, 10),
      daily('knee-bend-2', 'seated-knee-bend', 1, 10),
      threeDays('bridge-2', 'bridge', 2, 8),
      threeDays('sit-to-stand-2', 'sit-to-stand-with-hands', 2, 5),
      threeDays('heel-raise-2', 'heel-raise', 2, 10),
      daily('balance-2', 'feet-together-stand', 3, 10),
      daily('walk-2', 'walking', 1, 10),
      daily('thigh-stretch-2', 'seated-hamstring-stretch', 2, 20),
      daily('calf-stretch-2', 'calf-stretch', 2, 20),
    ],
    [
      daily('knee-bend-3', 'seated-knee-bend', 2, 10),
      threeDays('straight-leg-raise-3', 'straight-leg-raise', 2, 10),
      threeDays('sit-to-stand-3', 'sit-to-stand', 2, 8),
      threeDays('heel-raise-3', 'heel-raise', 3, 10),
      daily('balance-3', 'one-foot-in-front', 3, 10),
      daily('walk-3', 'walking', 1, 15),
      daily('thigh-stretch-3', 'seated-hamstring-stretch', 2, 30),
      daily('calf-stretch-3', 'calf-stretch', 2, 30),
    ],
  ],
  badPain: { from: 7, words: null },
  // The topics of her design of November 2026 (docs/RESEARCH.md §2, 4). Whether there is any teaching, on what, and all of its text are hers.
  teaching: [
    { id: 'operation-day', title: { en: 'The day of the operation', hi: 'ऑपरेशन का दिन', kn: 'ಆಪರೇಷನ್ ದಿನ' }, text: null },
    { id: 'in-hospital', title: { en: 'In hospital, after the operation', hi: 'ऑपरेशन के बाद, अस्पताल में', kn: 'ಆಪರೇಷನ್ ನಂತರ, ಆಸ್ಪತ್ರೆಯಲ್ಲಿ' }, text: null },
    { id: 'pain-and-moving', title: { en: 'Pain, and moving the knee', hi: 'दर्द, और घुटने को हिलाना', kn: 'ನೋವು, ಮತ್ತು ಮೊಣಕಾಲು ಆಡಿಸುವುದು' }, text: null },
  ],
};
