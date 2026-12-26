/** Walking where one is: each foot rolls over ground that goes back under it, and the hips ride over the leg that stands. */

import type { Walk } from '../../content/movements/movement.ts';
import { ease } from '../../source/core/motion/camera.ts';
import type { Small } from '../../source/core/motion/person.ts';
import { forBoth, outward, type Frame, type Leg } from '../../source/core/motion/skeleton.ts';
import { NONE, aboutX, aboutY, add, apply, axis, clamp, compose, degrees, length, mix, mixVec, reversed, scale, subtract, type Vec } from '../../source/core/motion/space.ts';
import { SIDES, type Body, type Side } from '../../source/domain/figure.ts';
import { legBetween, legTo, withLeg, type Foothold } from './limbs.ts';
import type { Skin } from './patches.ts';
import { fullPose, placeFigure, type Pose } from './pose.ts';
import { solve } from './solve.ts';

interface Now {
  readonly pose: Pose;
  readonly root: Vec;
  readonly small: Small;
}

/** Which of these points is lowest. */
const lowestOf = (points: readonly Vec[]): number => points.reduce((best, [, y], index) => (y < (points[best]?.[1] ?? 0) ? index : best), 0);
/** How far it is from a leg's hip to its ankle, with its knee bent as it is. */
const reachOf = ({ at: { hip, ankle } }: Leg): number => length(subtract(ankle, hip));
const legLength = ({ thigh, shank }: Body): number => thigh + shank;
/** How far (cm) the ground goes back each time the movement repeats. */
export const strideOf = (body: Body, { step }: Walk): number => 2 * step * legLength(body);

/** The toes stay flat until they are bent up this far (degrees); then the foot goes on over their tips. */
const TOES_BEND = 24;
export const toesFor = (up: number): number => clamp(-up, 0, TOES_BEND);
/** Over how much of a stride a foot leaves the way of the ground, and comes back to it before it lands. */
const LEAVES = 0.08;
const RETURNS = 0.06;
const LANDS_FROM = 1 - RETURNS;
/** How far (cm) off the ground a foot swings at the least, and how gently it comes to that. */
const CLEARS = 1;
const GENTLY = 0.5;
/** In a stride, when the hips are midway to the side that stands, and midway of their surge ahead. */
const SWAYS_FROM = 0.075;
const SURGES_FROM = 0.025;

/** The furthest (degrees) a foot's toes are up as it lands, and down as it leaves. */
const [MOST_UP, MOST_DOWN] = [30, 80];
const rolls = new WeakMap<Skin, ReadonlyMap<Side, readonly Vec[]>>();
/**
 * Where the ankle is over a foot that rolls without slipping, from where the foot was flat with its ankle over
 * nothing: a place for each degree its toes point, from `MOST_DOWN` down to `MOST_UP` up. From degree to degree the
 * foot turns about whichever point of its skin is lowest.
 */
function rollOf(skin: Skin, side: Side): readonly Vec[] {
  const standing = placeFigure(skin.body, fullPose({}));
  const leg = standing.legs[side];
  const pointsAt = (up: number): readonly Vec[] => {
    const turned = withLeg(standing, side, { ...leg, turn: { ...leg.turn, foot: aboutX(-up) } });
    const small: Small = { grip: { left: 0, right: 0 }, toes: forBoth((which) => (which === side ? toesFor(up) : 0)) };
    return skin.points(turned, `${side}.underfoot`, small).map((point) => subtract(point, leg.at.ankle));
  };
  const roll = (way: 1 | -1, most: number): readonly Vec[] => {
    let points = pointsAt(0);
    let along = 0;
    return Array.from({ length: most }, (_, index): Vec => {
      const lowest = lowestOf(points);
      const was = points[lowest] ?? NONE;
      points = pointsAt(way * (index + 1));
      along += was[2] - (points[lowest] ?? NONE)[2];
      return [0, -Math.min(...points.map(([, y]) => y)), along];
    });
  };
  const flat: Vec = [0, -Math.min(...pointsAt(0).map(([, y]) => y)), 0];
  return [...reversed(roll(-1, MOST_DOWN)), flat, ...roll(1, MOST_UP)];
}
/** Where the ankle is over a foot whose toes point up so many degrees, or down, from the foot's own place on the ground. */
export function rolledTo(skin: Skin, side: Side, up: number): Vec {
  const known = rolls.get(skin) ?? new Map(SIDES.map((which) => [which, rollOf(skin, which)]));
  rolls.set(skin, known);
  const places = known.get(side) ?? [];
  const at = clamp(up + MOST_DOWN, 0, places.length - 1);
  const from = Math.floor(at);
  return mixVec(places[from] ?? NONE, places[from + 1] ?? places[from] ?? NONE, at - from);
}

/** How much the leg at this part of its own stride decides how high the hips are (0 to 1): the one that stands, all of it; it passes over while both feet are down. */
function decides(gone: number, down: number): number {
  const both = down - 0.5;
  return gone < 0.5 ? ease(Math.min(1, gone / both)) : 1 - ease(Math.min(1, (gone - 0.5) / both));
}
/** How far a foot goes the way of the ground (0 to 1): all the way while it is down. */
const withGround = (gone: number, down: number): number => (gone <= down ? 1 : Math.max(1 - ease(Math.min(1, (gone - down) / LEAVES)), ease(Math.max(0, (gone - 1) / RETURNS + 1))));

/**
 * The body walking, `gone` (0 to 1) through a stride of the right leg. A foot lands so far ahead (cm) of the hips'
 * steady way that, as it does, both legs reach the ground with their knees as the pose has them: found as the
 * movement starts, and kept.
 */
export function walked(skin: Skin, { pose, root, small }: Now, walk: Walk, gone: number, known?: number): { readonly frame: Frame; readonly small: Small; readonly lands: number } {
  const { body } = skin;
  const long = legLength(body);
  const hips: Vec = [
    -Math.sin(2 * Math.PI * (gone - SWAYS_FROM)) * walk.sway * long,
    root[1],
    root[2] + Math.sin(4 * Math.PI * (gone - SURGES_FROM)) * walk.surge * long,
  ];
  const { legs } = placeFigure(body, pose, hips);
  const ownPart = (side: Side): number => (gone + (side === 'left' ? 0.5 : 0)) % 1;
  const toesUp = (side: Side): number => degrees(Math.asin(clamp(axis(legs[side].turn.foot, 2)[1], -1, 1)));
  /** Where a foot is as it rolls over the ground. Once it has left, its place there goes on until the next one's, before it lands, takes over. */
  const underfoot = (side: Side, lands: number): Foothold => {
    const own = ownPart(side);
    const since = own < (1 + walk.down) / 2 ? own : own - 1;
    const yaw = aboutY(walk.toesOut * outward(side));
    const flat: Vec = [walk.wide * long * outward(side), 0, root[2] + lands - 2 * walk.step * since * long];
    return { ankle: add(flat, apply(yaw, rolledTo(skin, side, toesUp(side)))), foot: compose(yaw, aboutX(-toesUp(side))) };
  };
  /** How high the hips are where this leg, its knee so bent, reaches from its foot. */
  const heightOver = (side: Side, { ankle }: Foothold): number => {
    const { hip } = legs[side].at;
    return ankle[1] + Math.sqrt(reachOf(legs[side]) ** 2 - (hip[0] - ankle[0]) ** 2 - (hip[2] - ankle[2]) ** 2) - (hip[1] - hips[1]);
  };
  const lands = known ?? solve((ahead) => heightOver('right', underfoot('right', ahead)) - heightOver('left', underfoot('left', ahead)), (walk.step * long) / 2);
  const feet = forBoth((side) => underfoot(side, lands));
  const high = SIDES.reduce((sum, side) => sum + decides(ownPart(side), walk.down) * heightOver(side, feet[side]), 0);
  let frame = placeFigure(body, pose, [hips[0], high, hips[2]]);
  const parts = forBoth((side) => withGround(ownPart(side), walk.down));
  const bent = { ...small, toes: forBoth((side) => mix(small.toes[side], toesFor(toesUp(side)), parts[side])) };
  for (const side of SIDES) {
    const leg = frame.legs[side];
    const { hip } = leg.at;
    const way = subtract(feet[side].ankle, hip);
    // On its way down to land, a foot stretches no knee straighter than the pose has it.
    const near = legTo(body, leg, side, { ...feet[side], ankle: ownPart(side) < LANDS_FROM ? feet[side].ankle : add(hip, scale(way, Math.min(1, reachOf(leg) / length(way)))) });
    const swung = legBetween(body, side, leg, near, parts[side]);
    frame = withLeg(frame, side, swung);
    // While it swings it is lifted by what it needs to clear the ground, coming to that gently.
    const short = CLEARS - Math.min(...skin.points(frame, `${side}.underfoot`, bent).map(([, y]) => y));
    const lift = ((short + Math.hypot(short, GENTLY)) / 2) * (1 - parts[side]);
    frame = withLeg(frame, side, legTo(body, swung, side, { ankle: add(swung.at.ankle, [0, lift, 0]), foot: swung.turn.foot }));
  }
  return { frame, small: bent, lands };
}
