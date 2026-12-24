import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/**
 * Leaning so far forward, the back leg straight at this slope; the front leg reaches this far ahead of the hips and is bent so much.
 * The legs slope alike to begin with, both nearly straight. The hips then come over the front foot, and the back ankle
 * bends as far as it normally does (20 degrees): the step is as long as leaves it the furthest to go.
 */
const leaning = (tilt: number, back: number, ahead: number, knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'neck.flex': -tilt * 0.5 },
  both: { 'hip.abduct': 2, 'shoulder.flex': 60, 'elbow.flex': 60 },
  left: { 'hip.flex': ahead + knee / 2 + tilt, 'knee.flex': knee, 'ankle.flex': knee / 2 - ahead },
  right: { 'hip.flex': tilt - back, 'knee.flex': 1, 'ankle.flex': back },
});

export const CALF_STRETCH = movement({
  furniture: { is: 'wall' },
  keys: [
    { name: 'ready', travel: 2.6, hold: 1.2, effort: 0, pose: leaning(1, 12.7, 12.7, 8) },
    { name: 'leaning', travel: 2.6, hold: 5, effort: 1, pose: leaning(7, 19.4, 6.5, 36.6) },
  ],
  contacts: [
    { do: 'feet' },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
    ...onBothSides((side) => ({ do: 'hand', side, on: 'wall', fingers: [0, 0, 1], swing: -75 })),
  ],
  bears: [...bear('floor', SIDES, FLAT_FOOT), ...bear('wall', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -113, pitch: 7 },
  pull: { at: 'leaning', from: 'right.knee', to: 'right.ankle', beside: 18 },
  arrows: [{ to: 'leaning', at: 'right.hip', from: [-6, 6, 15], way: [0, -1, 15] }],
  stills: ['ready', 'leaning'],
});
