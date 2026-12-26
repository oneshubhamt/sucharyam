import { SIDES } from '../../source/domain/figure.ts';
import { movement, type Foot, type PoseSpec } from './movement.ts';
import { ARMS_HANG, FLAT_FOOT, bear } from './shared.ts';

/** The knees bent so much, the trunk leaning so far; the left hand is on the rail, the right arm hangs. */
const stepping = (left: number, right: number, tilt: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'neck.flex': tilt * 0.3 },
  both: { ...ARMS_HANG, 'shoulder.abduct': 12 },
  left: { 'knee.flex': left, 'hip.flex': left / 2 + tilt },
  right: { 'knee.flex': right, 'hip.flex': right / 2 + tilt, 'shoulder.flex': -6 - tilt * 0.4, 'shoulder.abduct': 20 },
});
const BELOW: Foot = {};
const ABOVE: Foot = { on: 'step' };
/** A foot on its way over the edge of the step. */
const OVER_THE_EDGE = { on: 'step', ahead: -14, up: 5, heel: 18 } as const;

/** Up with the right foot, the left follows; down with the left foot, the right follows. */
export const LOW_STEP_UP = movement({
  furniture: { is: 'step', high: 10 },
  keys: [
    { name: 'below', travel: 1.5, hold: 1, effort: 0, pose: stepping(5, 5, 1), stands: { left: BELOW, right: BELOW, over: 0.5 } },
    { name: 'over the left', travel: 1.0, hold: 0, effort: 0, pose: stepping(8, 10, 1), stands: { left: BELOW, right: BELOW, over: 0.1 } },
    { name: 'right foot up', travel: 1.1, hold: 0, effort: 0.2, pose: stepping(9, 40, 3), stands: { left: BELOW, right: OVER_THE_EDGE, over: 0 } },
    { name: 'right foot on the step', travel: 1.0, hold: 0.4, effort: 0.4, pose: stepping(12, 50, 6), stands: { left: BELOW, right: ABOVE, over: 0.24, lead: 1 } },
    { name: 'pushing up', travel: 1.2, hold: 0, effort: 1, over: 'right', pose: stepping(8, 50, 15), stands: { left: { heel: 32 }, right: ABOVE, over: 0.7, lead: 2, slid: 6 } },
    { name: 'left foot follows', travel: 1.3, hold: 0, effort: 1, over: 'right', pose: stepping(45, 12, 5), stands: { left: OVER_THE_EDGE, right: ABOVE, over: 0.96, lead: 1, slid: 20 } },
    { name: 'above', travel: 1.1, hold: 1.2, effort: 0, pose: stepping(5, 5, 1), stands: { left: ABOVE, right: ABOVE, over: 0.5, slid: 26 } },
    { name: 'left foot back', travel: 1.5, hold: 0, effort: 0.8, over: 'right', pose: stepping(28, 14, 6), stands: { left: { ...OVER_THE_EDGE, ahead: -16 }, right: ABOVE, over: 0.94, lead: 1, slid: 22 } },
    { name: 'lowering', travel: 1.5, hold: 0, effort: 1, over: 'right', pose: stepping(6, 51, 15), stands: { left: { heel: 28 }, right: ABOVE, over: 0.68, lead: 2, slid: 8 } },
    { name: 'left foot down', travel: 1.0, hold: 0.3, effort: 0.4, pose: stepping(12, 50, 7), stands: { left: BELOW, right: ABOVE, over: 0.24, lead: 1 } },
    { name: 'right foot back', travel: 1.1, hold: 0, effort: 0.2, pose: stepping(9, 38, 3), stands: { left: BELOW, right: { ...OVER_THE_EDGE, ahead: -16 }, over: 0, lead: 1 } },
  ],
  contacts: [{ do: 'stand' }, { do: 'hold', side: 'left', on: 'rail', fingers: [0.6, -0.5, 0.62], palm: [-0.4, -0.85, 0], swing: -50 }],
  bears: [
    ...bear('floor', ['left'], ['ball'], ['left foot follows', 'above', 'left foot back']),
    ...bear('floor', ['right'], FLAT_FOOT, ['right foot up', 'right foot on the step', 'pushing up', 'left foot follows', 'above', 'left foot back', 'lowering', 'left foot down', 'right foot back']),
    ...bear('step', ['right'], FLAT_FOOT, ['below', 'over the left', 'right foot up', 'right foot back']),
    ...bear('step', ['left'], FLAT_FOOT, ['below', 'over the left', 'right foot up', 'right foot on the step', 'pushing up', 'left foot follows', 'left foot back', 'lowering', 'left foot down', 'right foot back']),
  ],
  works: SIDES,
  view: { yaw: -82, pitch: 12 },
  arrows: [
    { to: 'right foot on the step', since: 'below', at: 'right.ankle', from: [-13, 3, -26], way: [0, 9, 13] },
    { to: 'above', since: 'pushing up', at: 'left.ankle', from: [0, 2, -26], way: [0, 9, 13] },
    { to: 'left foot down', since: 'above', at: 'left.ankle', from: [0, 15, 8], way: [0, -9, -13] },
    { to: 'below', since: 'left foot down', at: 'right.ankle', from: [-13, 15, 14], way: [0, -9, -13] },
  ],
  stills: ['right foot on the step', 'above', 'left foot down'],
});
