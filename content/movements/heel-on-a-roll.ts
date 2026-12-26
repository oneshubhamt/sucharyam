import { movement, type PoseSpec } from './movement.ts';
import { ARMS_AT_SIDES, BACK_BEARS, BED_VIEW, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

const propped = (knee: number, ankle: number): PoseSpec => lying({ right: { 'hip.flex': 9, 'hip.rotate': 0, 'knee.flex': knee, 'ankle.flex': ankle } });

/** The heel stays on the roll. The knee, with nothing under it, starts a little bent, sinks, and is pressed down. */
export const HEEL_ON_A_ROLL = movement({
  furniture: { is: 'bed', lying: 'on the back', towelUnder: 'right.heel' },
  keys: [
    { name: 'loose', travel: 1.6, hold: 1.5, effort: 0, pose: propped(17, -16) },
    { name: 'pressing', travel: 1.6, hold: 5, effort: 1, pose: propped(4, 4) },
  ],
  contacts: [...LIE_DOWN, legRests('left'), { do: 'turn', angle: 'right.hip.flex', on: 'towel', by: ['right.heel'], sink: 0.6, until: 'touches' }, ...ARMS_AT_SIDES],
  bears: [...BACK_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], ['calf', 'heel']), ...bear('towel', ['right'], ['heel'])],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  nearer: { at: 'right.knee', shift: [0, 0, 20], tall: 78, view: { yaw: -84, pitch: 5 } },
  arrows: [{ to: 'pressing', at: 'right.knee', from: [0, 24.5, 0], way: [0, -9.5, 0], stays: true, near: true }],
  stills: ['loose', 'pressing'],
});
