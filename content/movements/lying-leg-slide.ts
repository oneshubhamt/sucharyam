import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';
import { SIDES } from '../../source/domain/figure.ts';

const out = (by: number) => lying({ right: { 'hip.abduct': by, 'hip.rotate': 0, 'ankle.flex': 2 } });

export const LYING_LEG_SLIDE = movement({
  furniture: { is: 'bed', lying: 'on the back', clothUnder: 'right' },
  keys: [
    { name: 'in the middle', travel: 2.6, hold: 1, effort: 0, pose: out(3) },
    { name: 'out to the side', travel: 2.6, hold: 1, effort: 1, pose: out(17) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), legRests('right'), ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', SIDES, ['calf', 'heel'])],
  works: ['right'],
  view: { yaw: -118, pitch: 54 },
  turns: LYING_TURNS,
  arrows: [
    { to: 'out to the side', at: 'right.ankle', from: [-14, 6, 0], way: [-16, 0, -2] },
    { to: 'in the middle', at: 'right.ankle', from: [8, 6, 0], way: [9, 0, 1] },
  ],
  stills: ['in the middle', 'out to the side'],
});
