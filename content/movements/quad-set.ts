import { SIDES } from '../../source/domain/figure.ts';
import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const QUAD_SET = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    // The knee starts a little bent, so that it can be seen to press down.
    { name: 'loose', travel: 1.3, hold: 1.5, effort: 0, pose: lying({ right: { 'knee.flex': 14, 'hip.rotate': 6 } }) },
    { name: 'squeezed', travel: 1.2, hold: 5, effort: 1, pose: lying({ right: { 'knee.flex': 0, 'hip.rotate': 0, 'ankle.flex': 6 } }) },
  ],
  contacts: [
    ...LIE_DOWN,
    legRests('left'),
    // The heel stays where it is; the knee goes down as it straightens.
    { do: 'leg', side: 'right', on: 'bed', sink: 0.8, most: 2.3, keepsKnee: true },
    ...ARMS_AT_SIDES,
  ],
  bears: [
    ...BACK_BEARS,
    ...HIPS_BEAR,
    ...bear('bed', SIDES, ['heel']),
    ...bear('bed', ['left'], ['calf']),
    // A knee a little bent holds the calf up.
    ...bear('bed', ['right'], ['calf'], ['loose']),
  ],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.knee', shift: [0, 0, 27], tall: 74, view: { yaw: -84, pitch: 5 } },
  arrows: [{ to: 'squeezed', at: 'right.knee', from: [0, 24.5, 0], way: [0, -9.5, 0], stays: true, near: true }],
  stills: ['loose', 'squeezed'],
});
