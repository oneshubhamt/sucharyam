import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, bear, onBothSides } from './shared.ts';

/** Sitting near the front of the chair, the right leg out straight on its heel, leaning so far forward from the hips with the back straight. */
const leaning = (tilt: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'spine.flex': -3, 'neck.flex': -tilt * 0.45 },
  both: { 'hip.abduct': 5, 'shoulder.flex': -10 + tilt, 'shoulder.abduct': 20, 'elbow.flex': 50 },
  left: { 'hip.flex': 89 + tilt, 'knee.flex': 90 },
  right: { 'hip.flex': 52 + tilt, 'knee.flex': 8, 'ankle.flex': 6 },
});

export const SEATED_HAMSTRING_STRETCH = movement({
  furniture: { is: 'chair', edge: true },
  keys: [
    { name: 'sitting tall', travel: 2.4, hold: 1.2, effort: 0, pose: leaning(-3) },
    { name: 'leaning', travel: 2.6, hold: 5, effort: 1, pose: leaning(26) },
  ],
  contacts: [
    { do: 'feet', of: 'left' },
    { do: 'drop', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 1.6 },
    { do: 'turn', angle: 'left.hip.flex', on: 'seat', by: ['left.thigh.back'], sink: 2.6, until: 'is above' },
    { do: 'plant', side: 'left', on: 'floor' },
    { do: 'turn', angle: 'right.hip.flex', on: 'floor', by: ['right.heel'], sink: 0.1, until: 'touches' },
    ...onBothSides((side) => ({ do: 'hand', side, on: 'own thigh', fingers: [0, 0, 1], swing: -30 })),
  ],
  bears: [...bear('seat', SIDES, ['buttock']), ...bear('floor', ['left'], FLAT_FOOT), ...bear('floor', ['right'], ['heel'])],
  works: ['right'],
  view: { yaw: -86, pitch: 9 },
  pull: { at: 'leaning', from: 'right.hip', to: 'right.knee', middle: 0.75, beside: 14 },
  arrows: [{ to: 'leaning', at: 'right.shoulder', from: [12, -12, 16], way: [0, -4, 17] }],
  stills: ['sitting tall', 'leaning'],
});
