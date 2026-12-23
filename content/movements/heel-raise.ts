import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_HAND, bear, onBothSides } from './shared.ts';

const standing = (tilt: number, ankle: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt },
  both: { 'hip.flex': tilt - 1, 'hip.abduct': 2, 'ankle.flex': ankle, 'shoulder.flex': 25, 'shoulder.abduct': 8, 'elbow.flex': 45 },
});

export const HEEL_RAISE = movement({
  furniture: { is: 'counter' },
  keys: [
    { name: 'flat', travel: 1.8, hold: 0.9, effort: 0, pose: standing(1, 1) },
    { name: 'raised', travel: 1.5, hold: 2, effort: 1, pose: standing(2, -31) },
  ],
  contacts: [
    ...onBothSides((side) => ({ do: 'toes', side })),
    { do: 'drop', on: 'floor', by: ['left.ball', 'right.ball', 'left.sole', 'right.sole', 'left.heel', 'right.heel'], sink: 0.1 },
    { do: 'stay', by: 'left.ball' },
    ...onBothSides((side) => ({ do: 'hand', side, on: 'counter', fingers: [-0.15, 0, 1], swing: -10 })),
  ],
  bears: [...bear('floor', SIDES, ['ball']), ...bear('floor', SIDES, ['heel'], ['raised']), ...bear('counter', SIDES, FLAT_HAND)],
  works: SIDES,
  view: { yaw: -110, pitch: 9 },
  nearer: { at: 'right.ankle', shift: [6, 6, 2], tall: 44, view: { yaw: -112, pitch: 8 } },
  arrows: [
    { to: 'raised', at: 'right.ankle', from: [0, -2, -21], way: [0, 12, 0], near: true },
    { to: 'flat', at: 'right.ankle', from: [0, 10, -21], way: [0, -12, 0], near: true },
  ],
  stills: ['flat', 'raised'],
});
