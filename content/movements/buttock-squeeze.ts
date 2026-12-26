import { movement } from './movement.ts';
import { SIDES } from '../../source/domain/figure.ts';
import { ARMS_ON_FRONT, HANDS_ON_FRONT, HEAD_BEARS, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const BUTTOCK_SQUEEZE = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    { name: 'loose', travel: 1.2, hold: 1.5, effort: 0, pose: lying({ both: ARMS_ON_FRONT }) },
    // Tightening, the buttocks turn the legs out a little.
    { name: 'squeezed', travel: 1.2, hold: 5, effort: 1, pose: lying({ both: { ...ARMS_ON_FRONT, 'hip.rotate': 14 } }) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), legRests('right'), ...HANDS_ON_FRONT],
  bears: [...HEAD_BEARS, ...HIPS_BEAR, ...bear('bed', SIDES, ['calf', 'heel'])],
  works: SIDES,
  view: { yaw: -128, pitch: 36 },
  turns: LYING_TURNS,
  nearer: { at: 'right.hip', shift: [0, 0, 6], tall: 58, view: { yaw: -92, pitch: 4 }, shows: 'muscle' },
  arrows: [
    { to: 'squeezed', at: 'right.hip', from: [-34, 0, 9], way: [12, 0, 0], stays: true },
    { to: 'squeezed', at: 'left.hip', from: [34, 0, 9], way: [-12, 0, 0], stays: true },
  ],
  stills: ['loose', 'squeezed'],
});
