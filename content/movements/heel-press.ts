import { movement, type PoseSpec } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

/** The right knee a little bent, its heel on the bed. Pressing moves nothing, so nothing moves but the toes. */
const pressing = (ankle: number): PoseSpec => lying({ right: { 'hip.flex': 17, 'hip.rotate': 0, 'knee.flex': 30, 'ankle.flex': ankle } });

export const HEEL_PRESS = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    { name: 'loose', travel: 1, hold: 1.5, effort: 0, pose: pressing(-12) },
    { name: 'pressing', travel: 1, hold: 5, effort: 1, pose: pressing(4) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), { do: 'leg', side: 'right', on: 'bed', sink: 0.8, most: 2.3, keepsKnee: true }, ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], ['calf']), ...bear('bed', ['left', 'right'], ['heel'])],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.knee', shift: [0, -6, 14], tall: 74, view: { yaw: -86, pitch: 5 }, shows: 'muscle' },
  arrows: [{ to: 'pressing', at: 'right.ankle', from: [-9, 13, -3], way: [0, -12, 0], stays: true, near: true }],
  stills: ['loose', 'pressing'],
});
