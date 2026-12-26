import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, bear, onBothSides } from './shared.ts';

/** Feet flat, the trunk a little forward, the hips as high as knees bent so much hold them. */
const sitting = (knee: number, ankle: number, tilt: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'spine.flex': 3, 'neck.flex': -tilt * 0.5 },
  both: { 'hip.flex': knee - ankle + tilt, 'hip.abduct': 3, 'knee.flex': knee, 'ankle.flex': ankle, 'shoulder.flex': -10, 'shoulder.abduct': 20, 'elbow.flex': 40 },
});

export const CHAIR_PUSH_UP = movement({
  furniture: { is: 'chair', short: true },
  keys: [
    { name: 'sitting', travel: 1.6, hold: 1, effort: 0, pose: sitting(88, 8, 7) },
    { name: 'pushed up', travel: 1.8, hold: 2, effort: 1, seated: 0, pose: sitting(79, 8, 10) },
  ],
  contacts: [
    { do: 'feet' },
    { do: 'sit', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 2.4, also: ['left.thigh.back', 'right.thigh.back'], most: 2.5 },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
    ...onBothSides((side) => ({ do: 'hand', side, on: 'arm rests', grips: true, fingers: [-0.18, 0, 1], swing: -75 })),
  ],
  bears: [...bear('seat', SIDES, ['buttock', 'thigh'], ['pushed up']), ...bear('floor', SIDES, FLAT_FOOT), ...bear('arm rests', SIDES, ['hand.heel'])],
  works: SIDES,
  view: { yaw: -70, pitch: 9 },
  arrows: [
    { to: 'pushed up', at: 'right.hip', from: [0, 16, 36], way: [0, 12, 0] },
    { to: 'sitting', at: 'right.hip', from: [0, 28, 36], way: [0, -12, 0] },
  ],
  stills: ['sitting', 'pushed up'],
});
