import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Leaning so far forward, the back leg straight at this slope; the front leg reaches this far ahead of the hips and is bent so much. */
const leaning = (tilt: number, back: number, ahead: number, knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'neck.flex': -tilt * 0.5 },
  both: { 'hip.abduct': 2, 'shoulder.flex': 60, 'elbow.flex': 60 },
  left: { 'hip.flex': ahead + knee / 2 + tilt, 'knee.flex': knee, 'ankle.flex': knee / 2 - ahead },
  right: { 'hip.flex': tilt - back, 'knee.flex': 1, 'ankle.flex': back },
});

export const CALF_STRETCH = movement({
  furniture: { is: 'wall' },
  keys: [
    { name: 'ready', travel: 2.6, hold: 1.2, effort: 0, pose: leaning(4, 15.5, 17, 2) },
    { name: 'leaning', travel: 2.6, hold: 5, effort: 1, pose: leaning(11, 20, 12.6, 31) },
  ],
  contacts: [
    { do: 'feet' },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
    ...onBothSides((side) => ({ do: 'hand', side, on: 'wall', fingers: [0, 0, 1], swing: -75 })),
  ],
  bears: [...bear('floor', SIDES, FLAT_FOOT), ...bear('wall', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -112, pitch: 8 },
  arrows: [
    { to: 'leaning', at: 'right.hip', from: [-6, 6, 15], way: [0, -1, 15] },
    { to: 'leaning', at: 'right.ankle', from: [-9, 12, -10], way: [0, -13, 0] },
  ],
  stills: ['ready', 'leaning'],
});
