import { SIDES } from '../../source/domain/figure.ts';
import { movement, type Contact, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** The three stages of standing balance (docs/PREHAB_DRAFT.md, 24), all at a kitchen counter with both hands on it. */

const ARMS = { 'shoulder.flex': 25, 'shoulder.abduct': 8, 'elbow.flex': 45 } as const;
/** Seen from behind, hands that point straight ahead are hidden by the forearms, so there they point outward. */
const hands = (outward: number): readonly Contact[] => onBothSides((side) => ({ do: 'hand', side, on: 'counter', fingers: [outward, 0, 1], swing: -40 }));
const [AHEAD, OUTWARD] = [hands(0.2), hands(1.07)];
/** The right foot takes a small step; the body goes with the left, which stays. */
const steps = (goes: 'along' | 'beside'): readonly Contact[] => [{ do: 'feet', of: 'left' }, { do: 'plant', side: 'left', on: 'floor' }, { do: 'plant', side: 'right', on: 'floor', goes }];
const HOLDS_ON = bear('counter', SIDES, FLAT_HAND);
/** From straight behind and a little above: the hands, wide apart, are seen on both sides of the body, and so are both feet. */
const WIDE = { is: 'counter', away: 3, hands: 0.66 } as const;
const BEHIND = { yaw: 180, pitch: 28 } as const;

/** Standing with each leg this far out to its side: unequal, the weight is over one of them. */
const standing = (left: number, right: number): PoseSpec => ({
  middle: { 'pelvis.tilt': 1 },
  both: { ...ARMS, 'hip.flex': 2, 'knee.flex': 2 },
  left: { 'hip.abduct': left },
  right: { 'hip.abduct': right },
});
const APART = standing(3, 3);

export const WEIGHT_SHIFT = movement({
  furniture: { is: 'counter', away: 1.5, hands: 0.7 },
  keys: [
    { name: 'in the middle', travel: 2, hold: 0.6, effort: 0.35, pose: APART },
    { name: 'over the right', travel: 2, hold: 1.6, effort: 1, over: 'right', pose: standing(8.5, -2.5) },
    { name: 'back in the middle', travel: 2, hold: 0.6, effort: 0.35, pose: APART },
    { name: 'over the left', travel: 2, hold: 1.6, effort: 1, over: 'left', pose: standing(-2.5, 8.5) },
  ],
  contacts: [{ do: 'feet' }, ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })), ...OUTWARD],
  bears: [...bear('floor', SIDES, FLAT_FOOT), ...HOLDS_ON],
  works: SIDES,
  view: BEHIND,
  arrows: [
    { to: 'over the right', at: 'right.hip', from: [-12, 2, -12], way: [-15, 0, 0] },
    { to: 'over the left', at: 'left.hip', from: [12, 2, -12], way: [15, 0, 0] },
  ],
  stills: ['in the middle', 'over the right', 'over the left'],
});

export const FEET_TOGETHER_STAND = movement({
  furniture: WIDE,
  keys: [
    // The weight is nearly over the leg that stays, before the other steps.
    { name: 'feet apart', travel: 1.5, hold: 1, effort: 0.35, pose: standing(-1.5, 6) },
    { name: 'stepping in', travel: 1.5, hold: 0, effort: 0.6, legDown: 0, pose: standing(-1, 2) },
    { name: 'feet together', travel: 1.5, hold: 5, effort: 1, pose: standing(-2.3, -2.6) },
    { name: 'stepping out', travel: 1.5, hold: 0, effort: 0.6, legDown: 0, pose: standing(-1, 2) },
  ],
  contacts: [...steps('beside'), ...OUTWARD],
  bears: [...bear('floor', ['left'], FLAT_FOOT), ...bear('floor', ['right'], FLAT_FOOT, ['stepping in', 'stepping out']), ...HOLDS_ON],
  works: SIDES,
  view: BEHIND,
  arrows: [{ to: 'feet together', since: 'feet apart', at: 'right.ankle', from: [-33, -5, -2], way: [15, 0, 0] }],
  stills: ['feet apart', 'feet together'],
});

/** The right foot this far (degrees of the leg) ahead of the hips, the left as far behind, both this near the middle line. */
const inLine = (apart: number, out: number): PoseSpec => ({
  middle: { 'pelvis.tilt': 2 },
  both: { ...ARMS, 'hip.abduct': out, 'knee.flex': 2 },
  left: { 'hip.flex': 2 - apart, 'ankle.flex': apart },
  right: { 'hip.flex': 2 + apart, 'ankle.flex': -apart },
});

export const ONE_FOOT_IN_FRONT = movement({
  furniture: { is: 'counter', away: 12, hands: 0.5 },
  keys: [
    { name: 'side by side', travel: 1.5, hold: 1, effort: 0.35, pose: APART },
    { name: 'stepping forward', travel: 1.5, hold: 0, effort: 0.6, legDown: 0, pose: inLine(4, -1) },
    { name: 'one in front', travel: 1.5, hold: 5, effort: 1, pose: inLine(9, -4) },
    { name: 'stepping back', travel: 1.5, hold: 0, effort: 0.6, legDown: 0, pose: inLine(4, -1) },
  ],
  contacts: [...steps('along'), ...AHEAD],
  bears: [...bear('floor', ['left'], FLAT_FOOT), ...bear('floor', ['right'], FLAT_FOOT, ['stepping forward', 'stepping back']), ...HOLDS_ON],
  works: SIDES,
  view: { yaw: -100, pitch: 16 },
  arrows: [{ to: 'one in front', since: 'side by side', at: 'right.ankle', from: [-22, -6, 6], way: [0, 0, 17] }],
  stills: ['side by side', 'one in front'],
});
