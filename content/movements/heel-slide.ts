import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const HEEL_SLIDE = movement({
  furniture: { is: 'bed', lying: 'on the back', clothUnder: 'right' },
  keys: [
    { name: 'straight', travel: 2.6, hold: 0.8, effort: 0, pose: lying({ right: { 'ankle.flex': -8, 'hip.rotate': 2 } }) },
    { name: 'bent', travel: 2.6, hold: 3, effort: 1, pose: lying({ right: { 'hip.flex': 50, 'hip.abduct': 3, 'hip.rotate': 0, 'knee.flex': 98, 'ankle.flex': -14 } }) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), legRests('right'), ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], ['calf', 'heel']), ...bear('bed', ['right'], ['heel']), ...bear('bed', ['right'], ['calf'], ['bent'])],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  arrows: [
    { to: 'bent', at: 'right.ankle', from: [-14, -7, 10], way: [0, 0, -18] },
    { to: 'straight', at: 'right.ankle', from: [-14, -7, -6], way: [0, 0, 18] },
  ],
  stills: ['straight', 'bent'],
});
