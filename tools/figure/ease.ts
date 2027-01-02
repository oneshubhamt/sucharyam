/**
 * How easy an arm is on its joints. With the hand in its place, the elbow is still free to swing round the line from
 * shoulder to wrist, and most hands to point another way: both go where shoulder, forearm and wrist are most at ease,
 * as they do by themselves in a person.
 */

import { NORMAL_RANGES } from '../../content/joints.ts';
import type { Arm, Frame } from '../../source/core/motion/skeleton.ts';
import { apply, back, mixVec, subtract, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { elbowSwung, handStraight, swingOf, withArm } from './limbs.ts';
import { armAngles } from './pose.ts';
import type { Support } from './supports.ts';

/** Each angle at rest, between the ends of what is easy (degrees): beyond those it is more and more of a strain. Ours, well inside where the joints end. */
const EASY = {
  'shoulder.flex': [-20, 15, 70],
  'shoulder.abduct': [0, 15, 40],
  'shoulder.rotate': [-50, -20, 10],
  'forearm.turn': [-60, -15, 30],
  'wrist.flex': [-35, -10, 30],
  'wrist.side': [-15, -5, 8],
  /** An elbow hangs: low, and a little out from the body. */
  'swing': [-110, -50, 10],
} as const;
type Eased = keyof typeof EASY;
const EASED = ['shoulder.flex', 'shoulder.abduct', 'shoulder.rotate', 'forearm.turn', 'wrist.flex', 'wrist.side', 'swing'] as const satisfies readonly Eased[];

/** From this near (degrees) to where a joint ends, it is a strain that soon outweighs all others. */
const KEEPS_OFF = 3;
const ANYWHERE = [-Infinity, Infinity] as const;

/** How strained an arm is: nothing, wholly at rest; each angle counts by the square of how far it is from there. */
export function strainOf(frame: Frame, side: Side, arm: Arm): number {
  const angles: Readonly<Record<Eased, number>> = { ...armAngles(withArm(frame, side, arm), side), swing: swingOf(frame.trunk.turn.chest, arm, side) };
  return EASED.reduce((sum, angle) => {
    const [least, rest, most] = EASY[angle];
    const away = angles[angle] - rest;
    const [low, high] = angle === 'swing' ? ANYWHERE : NORMAL_RANGES[angle];
    const past = Math.max(0, low + KEEPS_OFF - angles[angle], angles[angle] - high + KEEPS_OFF);
    return sum + (away / (away < 0 ? rest - least : most - rest)) ** 2 + past ** 2;
  }, 0);
}

/** How closely (degrees) the easiest is first looked for, and how closely it is then found. */
const COARSE = 15;
const FINE = 0.1;
/** The angle between these at which something costs least. */
export function easiest(cost: (angle: number) => number, from: number, to: number): number {
  let [best, least] = [from, Infinity];
  const tried = (angle: number): boolean => {
    const now = angle < from || angle > to ? Infinity : cost(angle);
    if (now >= least) return false;
    [best, least] = [angle, now];
    return true;
  };
  for (let angle = from; angle <= to; angle += COARSE) tried(angle);
  for (let step = COARSE / 2; step > FINE; ) if (!tried(best - step) && !tried(best + step)) step /= 2;
  return best;
}

/** The furthest an elbow swings: up behind, and up in front. */
const SWINGS = [-140, 60] as const;
/** An elbow that rests on a bed has its joint, as the skeleton has it, this far (cm) above; one that sinks deeper is soon worse than any strain. */
const ELBOW_HIGH = 2;
/** The chest and the belly, clothes and all: so far (cm) to each side beyond the shoulder joints, and so deep to front and back. An arm is outside them from here on its upper arm to there on its forearm. */
const TRUNK = { beyond: 3, deep: 17, from: 0.6, to: 0.4 } as const;
/** How far (cm) an arm is inside the trunk, or nothing. */
function inTrunk({ body, trunk: { at, turn } }: Frame, { at: { shoulder, elbow, wrist } }: Arm): number {
  const wide = body.shoulderHalf + TRUNK.beyond;
  const deep = (point: Vec): number => {
    const [x, , z] = apply(back(turn.chest), subtract(point, at.neck));
    return Math.max(0, 1 - Math.hypot(x / wide, z / TRUNK.deep)) * TRUNK.deep;
  };
  return deep(mixVec(shoulder, elbow, TRUNK.from)) + deep(elbow) + deep(mixVec(elbow, wrist, TRUNK.to));
}

/** The arm with its elbow where that is easiest, and neither in the body nor in the `bed` that whoever lies down lies on. A hand that is `free` to turn about its wrist goes straight on from the forearm. */
export function easyArm(frame: Frame, side: Side, arm: Arm, { bed, free = false }: { readonly bed?: Support | undefined; readonly free?: boolean } = {}): Arm {
  const swung = (aim: number): Arm => {
    const made = elbowSwung(frame.trunk.turn.chest, arm, side, aim);
    return free ? handStraight(made, side, EASY['forearm.turn'][1]) : made;
  };
  const sunk = ({ at: { elbow: [x, y, z] } }: Arm): number => Math.max(0, (bed?.top(x, z) ?? -Infinity) + ELBOW_HIGH - y);
  const cost = (now: Arm): number => strainOf(frame, side, now) + sunk(now) ** 2 + inTrunk(frame, now) ** 2;
  return swung(easiest((aim) => cost(swung(aim)), ...SWINGS));
}
