import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Feet flat, the knees bent so much, the trunk leaning so far forward as the hips go back. */
const bent = (knee: number, ankle: number, tilt: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'neck.flex': -tilt * 0.5 },
  both: { 'hip.flex': knee - ankle + tilt, 'hip.abduct': 3, 'knee.flex': knee, 'ankle.flex': ankle, 'shoulder.flex': 25, 'shoulder.abduct': 8, 'elbow.flex': 45 },
});

export const SMALL_KNEE_BEND = movement({
  furniture: { is: 'counter', away: 4 },
  keys: [
    { name: 'standing', travel: 2, hold: 1, effort: 0, pose: bent(2, 1, 1) },
    { name: 'bent', travel: 2, hold: 3, effort: 1, pose: bent(35, 14, 17) },
  ],
  contacts: [
    { do: 'feet' },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
    ...onBothSides((side) => ({ do: 'hand', side, on: 'counter', fingers: [-0.15, 0, 1], swing: -10 })),
  ],
  bears: [...bear('floor', SIDES, FLAT_FOOT), ...bear('counter', SIDES, FLAT_HAND)],
  works: SIDES,
  view: { yaw: -98, pitch: 9 },
  arrows: [
    { to: 'bent', at: 'right.hip', from: [0, 10, -20], way: [0, -9, -10] },
    { to: 'standing', at: 'right.hip', from: [0, 2, -26], way: [0, 11, 8] },
  ],
  stills: ['standing', 'bent'],
});
