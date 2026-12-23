import { SIDES } from '../../source/domain/figure.ts';
import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const ANKLE_PUMPS = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    // The calf points the foot away; the shin pulls it up.
    { name: 'pointed away', travel: 1.1, hold: 0.4, effort: [1, 0], pose: lying({ both: { 'ankle.flex': -38 } }) },
    { name: 'pulled up', travel: 1.1, hold: 0.4, effort: [0, 1], pose: lying({ both: { 'ankle.flex': 14 } }) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), legRests('right'), ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', SIDES, ['calf', 'heel'])],
  works: SIDES,
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.ankle', shift: [0, 9, -7], tall: 42, view: { yaw: -80, pitch: 14 } },
  arrows: [
    { to: 'pulled up', at: 'right.ankle', from: [0, 27, 6], way: [0, 0, -12], near: true },
    { to: 'pointed away', at: 'right.ankle', from: [0, 27, -4], way: [0, -1, 12], near: true },
  ],
  stills: ['pointed away', 'pulled up'],
});
