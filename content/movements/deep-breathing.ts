import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { ARMS_ON_FRONT, FLAT_FOOT, HANDS_ON_FRONT, HEAD_BEARS, HIPS_BEAR, KNEE_UP, LIE_DOWN, LYING_TURNS, bear, lying, onBothSides } from './shared.ts';

/** Knees bent, one hand on the belly and one on the chest. Only the belly, and the hand on it, move. */
const RESTING: PoseSpec = lying({ both: { ...KNEE_UP, 'hip.abduct': 4, ...ARMS_ON_FRONT } });

export const DEEP_BREATHING = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    { name: 'out', travel: 5, hold: 0.6, effort: 0, breath: 0, pose: RESTING },
    { name: 'in', travel: 4, hold: 0.4, effort: 0, breath: 1, pose: RESTING },
  ],
  contacts: [
    ...LIE_DOWN,
    ...onBothSides((side) => ({ do: 'plant', side, on: 'bed' })),
    ...HANDS_ON_FRONT,
  ],
  bears: [...HEAD_BEARS, ...HIPS_BEAR, ...bear('bed', SIDES, FLAT_FOOT)],
  works: SIDES,
  view: { yaw: -76, pitch: 22 },
  turns: LYING_TURNS,
  nearer: { at: 'right.hip', shift: [8, 8, -24], tall: 56, view: { yaw: -90, pitch: 12 }, shows: 'muscle' },
  arrows: [
    { to: 'in', at: 'right.wrist', from: [-3, 9, 6], way: [0, 10, 0], near: true },
    { to: 'out', at: 'right.wrist', from: [-3, 20, 6], way: [0, -10, 0], near: true },
  ],
  stills: ['out', 'in'],
});
