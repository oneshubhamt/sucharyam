import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const SHORT_ARC_QUAD = movement({
  furniture: { is: 'bed', lying: 'on the back', towelUnder: 'right.knee' },
  keys: [
    { name: 'heel down', travel: 2, hold: 1, effort: 0, pose: lying({ right: { 'hip.flex': 18, 'hip.rotate': 0, 'knee.flex': 52, 'ankle.flex': -8 } }) },
    { name: 'straight', travel: 1.6, hold: 5, effort: 1, pose: lying({ right: { 'hip.flex': 18, 'hip.rotate': 0, 'knee.flex': 0, 'ankle.flex': 6 } }) },
  ],
  contacts: [
    ...LIE_DOWN,
    legRests('left'),
    { do: 'turn', angle: 'right.hip.flex', on: 'towel', by: ['right.knee.back', 'right.thigh.back'], sink: 1, until: 'touches' },
    { do: 'turn', angle: 'right.knee.flex', on: 'bed', by: ['right.heel', 'right.calf'], sink: 0.5, until: 'is above' },
    ...ARMS_AT_SIDES,
  ],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], ['calf', 'heel']), ...bear('towel', ['right'], ['knee']), ...bear('bed', ['right'], ['heel'], ['straight'])],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.knee', shift: [0, 1, 15], tall: 74, view: { yaw: -82, pitch: 7 } },
  arrows: [
    { to: 'straight', at: 'right.ankle', from: [0, -2, 24], way: [0, 12, -5], near: true },
    { to: 'heel down', at: 'right.ankle', from: [0, 10, 19], way: [0, -12, 5], near: true },
  ],
  stills: ['heel down', 'straight'],
});
