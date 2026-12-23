import { movement } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

export const QUAD_SET = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    // The knee starts a little bent, so that it can be seen to press down.
    { name: 'loose', travel: 1.3, hold: 1.5, effort: 0, pose: lying({ right: { 'knee.flex': 14, 'hip.rotate': 6 } }) },
    { name: 'squeezed', travel: 1.2, hold: 5, effort: 1, press: 1, pose: lying({ right: { 'knee.flex': 0, 'hip.rotate': 0, 'ankle.flex': 6 } }) },
  ],
  contacts: [
    ...LIE_DOWN,
    legRests('left'),
    { do: 'leg', side: 'right', on: 'bed', sink: 0.8, most: 2.3, keepsKnee: true },
    { do: 'press', angle: 'right.hip.flex', on: 'bed', by: ['right.knee.back'], sink: 0.5 },
    ...ARMS_AT_SIDES,
  ],
  bears: [
    ...BACK_BEARS,
    ...HIPS_BEAR,
    ...bear('bed', ['left'], ['calf', 'heel']),
    // A knee a little bent holds the calf up; one pressed straight may raise the heel.
    ...bear('bed', ['right'], ['calf'], ['loose']),
    ...bear('bed', ['right'], ['heel'], ['squeezed']),
  ],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.knee', shift: [0, 0, 0], tall: 50, view: { yaw: -84, pitch: 5 } },
  arrows: [{ to: 'squeezed', at: 'right.knee', from: [0, 24.5, 0], way: [0, -9.5, 0], stays: true, near: true }],
  stills: ['loose', 'squeezed'],
});
