import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Upright, the left foot a step behind; the right knee, in the band, bent so much over a foot that stays, the hips where they are. */
const standing = (knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': 3, 'neck.flex': 4 },
  both: { 'hip.abduct': 2, 'shoulder.flex': 35, 'shoulder.abduct': 8, 'elbow.flex': 40 },
  left: { 'hip.flex': -7 + 3, 'knee.flex': 4, 'ankle.flex': 11 },
  right: { 'hip.flex': knee * 0.36 + 11, 'knee.flex': knee, 'ankle.flex': knee * 0.64 - 8 },
});

export const BAND_KNEE_STRAIGHTENING = movement({
  furniture: { is: 'table', away: 38 },
  strap: { is: 'band', round: 'knee', side: 'right' },
  keys: [
    { name: 'a little bent', travel: 2.6, hold: 1, effort: 0.2, pose: standing(26) },
    { name: 'straight', travel: 2, hold: 5, effort: 1, pose: standing(2) },
  ],
  contacts: [
    { do: 'feet', of: 'right' },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
    ...onBothSides((side) => ({ do: 'hand', side, on: 'table', fingers: [-0.15, 0, 1], swing: -10 })),
  ],
  bears: [...bear('floor', SIDES, FLAT_FOOT), ...bear('table', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -92, pitch: 8 },
  turns: { yaw: [-130, -60], pitch: [0, 30] },
  nearer: { at: 'right.knee', shift: [0, 2, 0], tall: 46, view: { yaw: -92, pitch: 8 } },
  arrows: [
    { to: 'straight', at: 'right.knee', from: [0, -8, 21], way: [0, 0, -12] },
    { to: 'a little bent', at: 'right.knee', from: [0, -8, 9], way: [0, 0, 12] },
  ],
  stills: ['a little bent', 'straight'],
});
