import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { LYING_TURNS, bear, onBothSides, prone } from './shared.ts';

/** On the front, the left knee bent so much over a small roll above it, both feet over the end of the bed. */
const hanging = (knee: number): PoseSpec => prone({ both: { 'hip.abduct': 9 }, left: { 'hip.flex': -6, 'knee.flex': knee } });

export const PRONE_KNEE_STRAIGHTENING = movement({
  furniture: { is: 'bed', lying: 'on the front', towelUnder: 'left.thigh' },
  keys: [
    { name: 'a little bent', travel: 2.6, hold: 1, effort: 0, pose: hanging(24) },
    { name: 'let go', travel: 3.6, hold: 6, effort: 1, pose: hanging(3) },
  ],
  contacts: [
    { do: 'drop', on: 'bed', by: ['chest.front'], sink: 2 },
    { do: 'turn', angle: 'pelvis.tilt', on: 'bed', by: ['hips.front'], sink: 2, until: 'touches' },
    { do: 'turn', angle: 'neck.bend', on: 'pillow', by: ['head.right'], sink: 2, until: 'touches' },
    { do: 'turn', angle: 'left.hip.flex', on: 'towel', by: ['left.thigh.front'], sink: 0.8, until: 'touches' },
    { do: 'turn', angle: 'right.hip.flex', on: 'bed', by: ['right.knee.front'], sink: 0.8, until: 'touches' },
    ...onBothSides((side) => ({ do: 'arm', side, on: 'bed', upper: [-1, 0, 0.3], fore: [-0.1, 0, -1], palm: 'down', sink: 1 })),
  ],
  bears: [{ part: 'head', on: 'pillow' }, { part: 'chest', on: 'bed' }, ...bear('towel', ['left'], ['thigh']), ...bear('bed', ['right'], ['knee']), ...bear('bed', SIDES, ['elbow', 'forearm'])],
  works: ['left'],
  view: { yaw: -72, pitch: 30 },
  nearer: { at: 'left.knee', shift: [0, 2, 12], tall: 62, view: { yaw: -86, pitch: 6 } },
  turns: LYING_TURNS,
  pull: { at: 'let go', from: 'left.hip', to: 'left.knee', middle: 1.05, beside: 15 },
  arrows: [{ to: 'let go', at: 'left.ankle', from: [-16, 14, 8], way: [0, -13, 0] }],
  stills: ['a little bent', 'let go'],
});
