import type { LimbAngle } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, FLAT_FOOT, HIPS_BEAR, KNEE_UP, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

const withLeg = (right: Readonly<Partial<Record<LimbAngle, number>>>): PoseSpec => lying({ left: KNEE_UP, right });
/** The thigh tightened: knee straight, toes up. */
const tight = (hip: number): PoseSpec => withLeg({ 'hip.flex': hip, 'hip.rotate': 0, 'knee.flex': 0, 'ankle.flex': 6 });

export const STRAIGHT_LEG_RAISE = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    { name: 'resting', travel: 0.9, hold: 0.8, effort: 0, pose: withLeg({ 'hip.flex': -14, 'hip.rotate': 4, 'knee.flex': 5, 'ankle.flex': -14 }) },
    { name: 'tightened', travel: 0.9, hold: 0.8, effort: 0.6, pose: tight(-14) },
    { name: 'raised', travel: 1.7, hold: 3, effort: 1, legDown: 0, lifts: { side: 'right', by: 'right.heel', up: 20 }, pose: tight(13) },
    { name: 'lowered', travel: 2.2, hold: 0.2, effort: 0.6, pose: tight(-14) },
  ],
  contacts: [...LIE_DOWN, { do: 'plant', side: 'left', on: 'bed' }, legRests('right'), ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], FLAT_FOOT), ...bear('bed', ['right'], ['calf', 'heel'], ['raised'])],
  works: ['right'],
  view: { yaw: -76, pitch: 16 },
  turns: LYING_TURNS,
  arrows: [
    { to: 'raised', at: 'right.ankle', from: [0, 13, -13], way: [0, 15, -3] },
    { to: 'lowered', at: 'right.ankle', from: [0, 28, -16], way: [0, -15, 3] },
  ],
  stills: ['resting', 'raised'],
});
