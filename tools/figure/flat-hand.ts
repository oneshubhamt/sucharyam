/**
 * How a person's hand lies on something level: tipped so that its heel and its knuckles both touch, the
 * fingers opened until their tips touch too, or closed round the end of what it holds. Measured once for each
 * hand; it lies so wherever it points.
 */

import type { LimbPatch } from '../../content/movements/movement.ts';
import { RELAXED } from '../../source/core/motion/person.ts';
import { outward } from '../../source/core/motion/skeleton.ts';
import { LEVEL, about, add, apply, axis, compose, cross, radians, scale, subtract, unit, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { outsideBox, type Rail } from './furniture.ts';
import { handTurn, withArm } from './limbs.ts';
import type { Skin } from './patches.ts';
import { fullPose, placeFigure } from './pose.ts';
import { furthest, solve } from './solve.ts';

/** Flat with the palm down or up, or `holding`: the palm on top of a rail's end and the fingers closed round it. */
export type Palm = 'down' | 'up' | 'holding';

/** How far the fingers close (as `Small.grip`) round the end of an arm rest: with less they stand off it, with more they fold up in front of it. */
const CLOSED = 0.43;
/** How far fingers may close (as `Small.grip`) to lie flat, and how far their tips go below the rest of the hand, in centimetres. */
const FINGERS = [-1.2, 0.2] as const;
const TIPS_BELOW = 0.1;
/** How deep (cm) a hand laid by itself goes, and how far fingers that hold press in. */
export const HAND_SINKS = 0.15;
const PRESSED = 0.15;
/** The middle of the palm, along the hand from the wrist. */
export const PALM = 0.45;
/** An arm rest goes on behind the hand, for further than it matters here. */
const LONG = 40;

const UP: Vec = [0, 1, 0];

/** A hand pointing this way, seen from above, its heel tipped up by so many degrees. */
function lyingHand(side: Side, palm: Palm, fingers: Vec, tip: number): Turn {
  const way = unit([fingers[0], 0, fingers[2]]);
  return compose(about(cross(UP, way), radians(tip)), handTurn(side, way, [0, palm === 'up' ? 1 : -1, 0]));
}

interface Lie {
  readonly tip: number;
  /** How far the wrist is above what the hand lies on. */
  readonly high: number;
  readonly grip: number;
}

/** Some of a hand's surface, turned so and closed so far, from its wrist. */
function handSurface(skin: Skin, side: Side, hand: Turn, grip: number, patches: readonly LimbPatch[]): readonly Vec[] {
  const standing = placeFigure(skin.body, fullPose({}));
  const arm = standing.arms[side];
  const frame = withArm(standing, side, { ...arm, turn: { ...arm.turn, hand, forearm: hand } });
  const wrist = add(arm.at.wrist, skin.shoulderShift(frame, side));
  const small = { ...RELAXED, grip: { left: grip, right: grip } };
  return patches.flatMap((patch) => skin.points(frame, `${side}.${patch}`, small)).map((point) => subtract(point, wrist));
}

function measured(skin: Skin, side: Side, palm: Palm): Lie {
  /** How far below the wrist these parts of the hand come. */
  const depth = (tip: number, grip: number, patches: readonly LimbPatch[]): number => -Math.min(...handSurface(skin, side, lyingHand(side, palm, [0, 0, 1], tip), grip, patches).map(([, y]) => y));
  const tip = solve((angle) => depth(angle, 0, ['knuckles']) - depth(angle, 0, ['hand.heel']), 0, 45);
  const palmDepth = (grip: number): number => depth(tip, grip, ['hand.heel', 'knuckles']);
  if (palm === 'up') return { tip, grip: 0, high: palmDepth(0) };
  const tipsAt = palmDepth(0) + TIPS_BELOW;
  const grip = palm === 'holding' ? CLOSED : furthest(...FINGERS, (value) => depth(tip, value, ['fingers']) < tipsAt);
  return { tip, grip, high: palmDepth(grip) };
}

const known = new WeakMap<Skin, Map<string, Lie>>();
/** A hand lying with its fingers pointing this way: how it is turned, how high its wrist is, and how open its fingers are. */
export function layHand(skin: Skin, side: Side, palm: Palm, fingers: Vec): Omit<Lie, 'tip'> & { readonly turn: Turn } {
  const lies = known.get(skin) ?? new Map<string, Lie>();
  known.set(skin, lies);
  const lie = lies.get(`${side} ${palm}`) ?? measured(skin, side, palm);
  lies.set(`${side} ${palm}`, lie);
  return { turn: lyingHand(side, palm, fingers, lie.tip), high: lie.high, grip: lie.grip };
}

/** From a hand's wrist to the spot it lies on, under the middle of its palm. */
export function toSpot(skin: Skin, { turn, high }: Pick<ReturnType<typeof layHand>, 'turn' | 'high'>): Vec {
  const [x, , z] = scale(axis(turn, 1), -skin.body.hand * PALM);
  return [x, HAND_SINKS - high, z];
}

/** The middle of a closed fist is this far along the hand from the wrist. */
const FIST = 0.72;
/** How far fingers may close (as `Small.grip`) round a bar. */
const ROUND_A_BAR = [0.25, 1] as const;

/** A hand closed round a bar so thick (its radius), turned so: how far its fingers close, and where the bar's middle is, from the wrist. */
export function closeHand(skin: Skin, side: Side, turn: Turn, radius: number): { readonly grip: number; readonly bar: Vec } {
  const lies = closed.get(skin) ?? new Map<string, { readonly grip: number; readonly off: number }>();
  closed.set(skin, lies);
  const key = `${side} ${String(radius)}`;
  const made = lies.get(key) ?? closedRound(skin, side, radius);
  lies.set(key, made);
  return { grip: made.grip, bar: apply(turn, barIn(skin, side, made.off)) };
}
const closed = new WeakMap<Skin, Map<string, { readonly grip: number; readonly off: number }>>();
/** The bar's middle in the hand's own directions, `off` the middle of the hand on its palm's side. */
const barIn = ({ body }: Skin, side: Side, off: number): Vec => [-off * outward(side), -body.hand * FIST, 0];

/** The palm lies on the bar, then the fingers close until they touch it. */
function closedRound(skin: Skin, side: Side, radius: number): { readonly grip: number; readonly off: number } {
  const apart = (points: readonly Vec[], off: number): number => {
    const [x, y] = barIn(skin, side, off);
    return Math.min(...points.map((point) => Math.hypot(point[0] - x, point[1] - y))) - radius;
  };
  const palm = handSurface(skin, side, LEVEL, 0, ['knuckles', 'palm']);
  const off = furthest(radius + 6, 0, (value) => apart(palm, value) > -PRESSED);
  const grip = furthest(...ROUND_A_BAR, (value) => apart(handSurface(skin, side, LEVEL, value, ['fingers']), off) > -PRESSED);
  return { grip, off };
}

/** Where the end of an arm rest is in the hand that holds it, from the spot under the middle of its palm. */
export interface HeldEnd {
  /** How far on its front is: as far as the fingers let it, closed round it. */
  readonly front: number;
  /** Which way and how far its inner side is, against the thumb; and how far the thumb stands out from that. */
  readonly inner: number;
  readonly thumb: number;
}
export function heldEnd(skin: Skin, fingers: Vec, { half, thick, round }: Rail): HeldEnd {
  const hand = layHand(skin, 'left', 'holding', fingers);
  const spot = toSpot(skin, hand);
  const surface = (patch: LimbPatch): readonly Vec[] => handSurface(skin, 'left', hand.turn, hand.grip, [patch]).map((point) => subtract(point, spot));
  const [fingersAt, thumbAt] = [surface('fingers'), surface('thumb')];
  /** Whether these points are clear of an arm rest that ends here, from this side of it to that. */
  const clear = (points: readonly Vec[], inner: number, outer: number, front: number): boolean => {
    const end = { at: [(inner + outer) / 2, -thick / 2, front - LONG / 2], size: [outer - inner, thick, LONG], round } as const;
    return points.every((point) => outsideBox(end, point) > -PRESSED);
  };
  const front = furthest(-skin.body.hand / 2, skin.body.hand, (value) => clear(fingersAt, -LONG, LONG, value));
  const inner = furthest(half, -half, (value) => clear(thumbAt, value, value + half * 2, front));
  return { front, inner, thumb: inner - Math.min(...thumbAt.map(([x]) => x)) };
}
