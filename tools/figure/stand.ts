/** Stepping: both feet go from where one key pose stands them to where the next does, and the hips ride over them. */

import type { Foot, Stand } from '../../content/movements/movement.ts';
import type { Small } from '../../source/core/motion/person.ts';
import { forBoth, outward, type Frame } from '../../source/core/motion/skeleton.ts';
import { aboutX, add, length, mix, subtract, type Vec } from '../../source/core/motion/space.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { legTo, withLeg, type Foothold } from './limbs.ts';
import type { Skin } from './patches.ts';
import { placeFigure, type Pose } from './pose.ts';
import type { Supports } from './supports.ts';
import { valuesAt, type Timeline, type WholeKey } from './timeline.ts';
import { rolledTo, toesFor } from './walk.ts';

/** Feet stand this far (cm) out from the middle unless it is said otherwise. */
const OUT = 9;
/** With the weight over one foot, the hips' middle goes this much of the way to it: a hand helps, and the other leg hangs on its own side. */
const GOES_OVER = 0.72;

/** A leg is stretched this far at most, of its whole length: about 4 degrees short of straight at the knee. */
const NEARLY_STRAIGHT = 0.9993;
/** The lesser of two numbers, passing gently (over about so much of a centimetre) from one to the other. */
const GENTLY = 0.4;
const gentlyLeast = (a: number, b: number): number => (a + b - Math.hypot(a - b, GENTLY)) / 2;

/** Where each foot's own place is, how far its heel is lifted, where the weight is, and how far a hand has slid along its rail: worked out between key poses. */
export interface Stood {
  readonly feet: Readonly<Record<Side, { readonly at: Vec; readonly heel: number }>>;
  readonly over: number;
  readonly lead: number;
  readonly slid: number;
}

function standOf({ name, stands }: WholeKey): Stand {
  if (stands === undefined) throw new Error(`Where the feet stand is missing: ${name}.`);
  return stands;
}

/** Where the feet are at a moment. */
export function stoodAt(timeline: Timeline, supports: Supports, seconds: number): Stood {
  const now = valuesAt(timeline, seconds);
  const foot = (side: Side): Stood['feet'][Side] => {
    const value = (of: (foot: Foot) => number): number => now((key) => of(standOf(key)[side]));
    const [high, far] = [supports.step?.top(-OUT, supports.step.ahead ?? 0) ?? 0, supports.step?.ahead ?? 0];
    return {
      at: [
        value(({ out = OUT }) => out) * outward(side),
        value(({ on, up = 0 }) => (on === 'step' ? high : 0) + up),
        value(({ on, ahead = 0 }) => (on === 'step' ? far : 0) + ahead),
      ],
      heel: value(({ heel = 0 }) => heel),
    };
  };
  return { feet: forBoth(foot), over: now((key) => standOf(key).over), lead: now((key) => standOf(key).lead ?? 0), slid: now((key) => standOf(key).slid ?? 0) };
}

/** The body with its feet there. */
export function stoodOn(skin: Skin, pose: Pose, small: Small, { feet, over, lead }: Stood): { readonly frame: Frame; readonly small: Small } {
  const { body } = skin;
  const holds = forBoth((side): Foothold => {
    const { at, heel } = feet[side];
    return { ankle: add(at, rolledTo(skin, side, -heel)), foot: aboutX(heel) };
  });
  const [x, z] = ([0, 2] as const).map((way) => mix(feet.left.at[way], feet.right.at[way], over));
  const [across, along] = [(x ?? 0) * GOES_OVER, (z ?? 0) + lead];
  const { legs } = placeFigure(body, pose, [across, 0, along]);
  /** How high the hips are where a leg so long, from hip to ankle, reaches from its foot. */
  const highOn = (side: Side, long: number): number => {
    const { hip } = legs[side].at;
    const from = holds[side].ankle;
    return from[1] + Math.sqrt(Math.max(0, long ** 2 - (hip[0] - from[0]) ** 2 - (hip[2] - from[2]) ** 2)) - hip[1];
  };
  // As high as the pose has the knee that bears the weight; and no higher than both legs reach, or a knee would snap straight.
  const asPosed = forBoth((side) => highOn(side, length(subtract(legs[side].at.ankle, legs[side].at.hip))));
  const high = SIDES.reduce((least, side) => gentlyLeast(least, highOn(side, (body.thigh + body.shank) * NEARLY_STRAIGHT)), mix(asPosed.left, asPosed.right, over));
  let frame = placeFigure(body, pose, [across, high, along]);
  for (const side of SIDES) frame = withLeg(frame, side, legTo(body, frame.legs[side], side, holds[side]));
  return { frame, small: { ...small, toes: forBoth((side) => toesFor(-feet[side].heel)) } };
}
