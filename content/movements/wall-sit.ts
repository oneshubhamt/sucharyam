import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { ARMS_HANG, FLAT_FOOT, bear, onBothSides } from './shared.ts';

/** The back upright on the wall, the feet out in front of it, the knees bent so much. */
const slid = (hip: number, knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': -2, 'spine.flex': 2 },
  both: { ...ARMS_HANG, 'shoulder.flex': 2, 'shoulder.abduct': 14, 'elbow.flex': 8, 'hip.flex': hip, 'hip.abduct': 3, 'knee.flex': knee, 'ankle.flex': knee - hip - 2 },
});

export const WALL_SIT = movement({
  furniture: { is: 'wall', behind: true },
  keys: [
    { name: 'leaning', travel: 2.4, hold: 1.4, effort: 0.1, pose: slid(20, 8) },
    { name: 'slid down', travel: 3, hold: 5, effort: 1, pose: slid(41, 44) },
  ],
  contacts: [
    { do: 'feet' },
    { do: 'lean', on: 'wall', by: ['blades', 'seat'], sink: 0.6 },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
  ],
  bears: [{ part: 'upper back', on: 'wall' }, ...bear('wall', SIDES, ['buttock']), ...bear('floor', SIDES, FLAT_FOOT)],
  works: SIDES,
  view: { yaw: -66, pitch: 9 },
  arrows: [
    { to: 'slid down', at: 'right.hip', from: [-14, 26, -14], way: [0, -17, 0] },
    { to: 'leaning', at: 'right.hip', from: [-14, 12, -14], way: [0, 17, 0] },
  ],
  stills: ['leaning', 'slid down'],
});
