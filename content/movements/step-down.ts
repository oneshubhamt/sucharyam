import { movement, type PoseSpec } from './movement.ts';
import { ARMS_HANG, FLAT_FOOT, bear } from './shared.ts';

/** The right knee bent so much over its foot, the trunk leaning so far as the hips go back; the left leg hangs beside the step. */
const lowered = (knee: number, tilt: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'neck.flex': -tilt * 0.4 },
  both: { ...ARMS_HANG, 'shoulder.abduct': 14 },
  left: { 'hip.flex': 4 + tilt, 'knee.flex': 8, 'shoulder.abduct': 24 },
  right: { 'hip.flex': knee * 0.55 + tilt, 'knee.flex': knee, 'shoulder.flex': 14 },
});
const ON_THE_STEP = { on: 'step' } as const;
const HIGH = 8;

/** On a low step with the right foot, the left heel goes down beside it to tap the floor. */
export const STEP_DOWN = movement({
  furniture: { is: 'step', high: HIGH, beside: true },
  keys: [
    { name: 'on the step', travel: 1.8, hold: 1, effort: 0.4, pose: lowered(6, 1), stands: { left: { up: HIGH, out: 14 }, right: ON_THE_STEP, over: 1 } },
    { name: 'heel taps', travel: 3, hold: 0.4, effort: 1, pose: lowered(42, 24), stands: { left: { heel: -18, out: 14, ahead: 6 }, right: ON_THE_STEP, over: 1, lead: -6.5, slid: 3 } },
  ],
  contacts: [{ do: 'stand' }, { do: 'hold', side: 'right', on: 'rail', fingers: [0.6, -0.5, 0.62], palm: [-0.4, -0.85, 0], swing: -50 }],
  bears: [...bear('step', ['right'], FLAT_FOOT), ...bear('floor', ['left'], ['heel'], ['on the step'])],
  works: ['right'],
  view: { yaw: 25, pitch: 12 },
  arrows: [
    { to: 'heel taps', at: 'left.ankle', from: [15, 4, 0], way: [0, -13, 0] },
    { to: 'on the step', at: 'left.ankle', from: [15, -7, 0], way: [0, 13, 0] },
  ],
  stills: ['on the step', 'heel taps'],
});
