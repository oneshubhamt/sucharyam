import { SIDES } from '../../source/domain/figure.ts';
import { movement, type Bearing, type Contact, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** What one leg does while the other stands, both hands on a kitchen counter: out to the side, back, and the heel up behind. */

type Leg = NonNullable<PoseSpec['right']>;
const ARMS = { 'shoulder.flex': 25, 'shoulder.abduct': 8, 'elbow.flex': 45 } as const;
const HANDS: readonly Contact[] = onBothSides((side) => ({ do: 'hand', side, on: 'counter', fingers: [-0.15, 0, 1], swing: -10 }));
const OUTWARD: readonly Contact[] = onBothSides((side) => ({ do: 'hand', side, on: 'counter', fingers: [0.2, 0, 1], swing: -20 }));
/** The left foot stays; the right leaves the floor as the pose says. */
const LEGS: readonly Contact[] = [{ do: 'feet', of: 'left' }, { do: 'plant', side: 'left', on: 'floor' }, { do: 'plant', side: 'right', on: 'floor', lifts: true }];

/** The knee of the leg that stands is not locked. */
const STANDS = 6;

/** The trunk upright; the hips go a little over the leg that stands, which is this far in. */
const standing = (over: number, right: Leg, tilt = 1): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt },
  both: { ...ARMS, 'hip.flex': tilt, 'knee.flex': 2, 'hip.abduct': 2 },
  left: { 'hip.abduct': over, 'hip.flex': STANDS / 2 + tilt, 'knee.flex': STANDS, 'ankle.flex': STANDS / 2 },
  right,
});
/** Both feet down, the weight in the middle and then over the left. */
const READY = standing(2, {});
const OVER_THE_LEFT = standing(-2, { 'hip.abduct': 6 });

const bears = <const Key extends string>(...lifted: readonly Key[]): readonly Bearing<Key>[] => [...bear('floor', ['left'], FLAT_FOOT), ...bear('floor', ['right'], FLAT_FOOT, lifted), ...bear('counter', SIDES, FLAT_HAND)];

export const STANDING_SIDE_LEG_LIFT = movement({
  furniture: { is: 'counter', away: 1.5, hands: 0.7 },
  keys: [
    { name: 'standing', travel: 1, hold: 0.8, effort: 0.2, pose: READY },
    { name: 'over the left', travel: 1, hold: 0, effort: 0.5, pose: OVER_THE_LEFT },
    { name: 'out to the side', travel: 1.9, hold: 2, effort: 1, legDown: 0, pose: standing(-3, { 'hip.abduct': 25 }) },
    { name: 'down', travel: 2.1, hold: 0, effort: 0.5, pose: OVER_THE_LEFT },
  ],
  contacts: [...LEGS, ...OUTWARD],
  bears: bears('out to the side'),
  works: SIDES,
  view: { yaw: 180, pitch: 14 },
  arrows: [
    { to: 'out to the side', at: 'right.ankle', from: [-14, 4, 0], way: [-15, 5, 0] },
    { to: 'down', at: 'right.ankle', from: [-38, 17, 0], way: [12, -9, 0] },
  ],
  stills: ['standing', 'out to the side'],
});

export const STANDING_LEG_BACK = movement({
  furniture: { is: 'counter' },
  keys: [
    { name: 'standing', travel: 1, hold: 0.8, effort: 0, pose: READY },
    { name: 'over the left', travel: 1, hold: 0, effort: 0.4, pose: OVER_THE_LEFT },
    { name: 'back', travel: 1.8, hold: 2, effort: 1, legDown: 0, pose: standing(-2, { 'hip.flex': -14, 'knee.flex': 9, 'ankle.flex': 13 }, 2) },
    { name: 'down', travel: 2, hold: 0, effort: 0.4, pose: OVER_THE_LEFT },
  ],
  contacts: [...LEGS, ...HANDS],
  bears: bears('back'),
  works: ['right'],
  view: { yaw: -104, pitch: 9 },
  arrows: [
    { to: 'back', at: 'right.ankle', from: [0, 4, -20], way: [0, 7, -14] },
    { to: 'down', at: 'right.ankle', from: [0, 15, -40], way: [0, -7, 13] },
  ],
  stills: ['standing', 'back'],
});

export const STANDING_HEEL_LIFT = movement({
  furniture: { is: 'counter' },
  keys: [
    { name: 'standing', travel: 1, hold: 0.8, effort: 0, pose: READY },
    { name: 'over the left', travel: 1, hold: 0, effort: 0.4, pose: OVER_THE_LEFT },
    { name: 'heel up', travel: 2, hold: 2, effort: 1, legDown: 0, pose: standing(-2, { 'hip.flex': 0, 'knee.flex': 85, 'ankle.flex': 0 }) },
    { name: 'down', travel: 2.2, hold: 0, effort: 0.4, pose: OVER_THE_LEFT },
  ],
  contacts: [...LEGS, ...HANDS],
  bears: bears('heel up'),
  works: ['right'],
  view: { yaw: -104, pitch: 9 },
  arrows: [
    { to: 'heel up', at: 'right.ankle', from: [0, 2, -16], way: [0, 14, -4] },
    { to: 'down', at: 'right.ankle', from: [0, 0, -22], way: [0, -14, 4] },
  ],
  stills: ['standing', 'heel up'],
});
