/**
 * Each muscle's lane, one of four. The drawing marks a point of the cloth with a number for each lane, not for
 * each of the 28 muscles; muscles that touch are in different lanes, so that it can tell them apart and leave a
 * line between them. The calf's two are in one, and glow as one calf. Worked out from the bodies, and held to
 * them by `tools/figure/people.test.ts`.
 */

import type { MuscleId } from '../../../domain/muscles.ts';

export const LANES = 4;
export const LANE: Readonly<Record<MuscleId, 0 | 1 | 2 | 3>> = {
  'rectus-femoris': 0,
  'vastus-lateralis': 2,
  'vastus-medialis': 3,
  adductors: 1,
  'hamstrings-lateral': 0,
  'hamstrings-medial': 2,
  gastrocnemius: 1,
  soleus: 1,
  'tibialis-anterior': 0,
  peroneals: 2,
  'gluteus-maximus': 1,
  'gluteus-medius': 2,
  'hip-flexors': 2,
  'rectus-abdominis': 3,
  obliques: 1,
  'erector-spinae': 3,
  'latissimus-dorsi': 0,
  'trapezius-upper': 2,
  'trapezius-lower': 1,
  'pectoralis-major': 0,
  'deltoid-front': 3,
  'deltoid-side': 0,
  'deltoid-rear': 3,
  biceps: 1,
  triceps: 2,
  'forearm-flexors': 1,
  'forearm-extensors': 0,
  // Deep inside, so no body lights it.
  diaphragm: 3,
};
