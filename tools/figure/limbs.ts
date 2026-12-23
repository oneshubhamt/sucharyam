/** Arms and legs closed on to a place, their bones keeping their length. */

import { outward, type Arm, type Frame, type Leg } from '../../source/core/motion/skeleton.ts';
import { about, aboutX, aboutY, add, apply, axis, back, between, carry, clamp, compose, cross, degrees, dot, length, mixVec, radians, scale, subtract, unit, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Body, Side } from '../../source/domain/figure.ts';

/** Where a planted foot stays. */
export interface Foothold {
  readonly ankle: Vec;
  readonly foot: Turn;
}

export const withLeg = (frame: Frame, side: Side, leg: Leg): Frame => ({ ...frame, legs: { ...frame.legs, [side]: leg } });
export const withArm = (frame: Frame, side: Side, arm: Arm): Frame => ({ ...frame, arms: { ...frame.arms, [side]: arm } });

/** The turn whose own axes point these ways. */
const turnFrom = (x: Vec, y: Vec, z: Vec): Turn => back([x, y, z]);

/** Two bones closed on to a point: the hinge bends as far as the distance needs, in the plane it already bent in. */
function closed(root: Vec, turn: Turn, upper: Vec, lower: number, target: Vec, way: 1 | -1): { readonly turn: Turn; readonly bend: number; readonly hinge: Vec } {
  const reach = subtract(target, root);
  const cosine = (dot(reach, reach) - lower * lower - dot(upper, upper)) / (2 * Math.hypot(upper[1], upper[2]) * lower);
  const bend = degrees(Math.acos(clamp(cosine, -1, 1))) * way;
  const whole = add(upper, apply(aboutX(bend), [0, -lower, 0]));
  const turned = compose(carry(apply(turn, whole), reach), turn);
  return { turn: turned, bend, hinge: add(root, apply(turned, upper)) };
}

/** The leg with its foot there. */
export function legTo(body: Body, leg: Leg, side: Side, { ankle, foot }: Foothold): Leg {
  const { turn: thigh, bend, hinge: knee } = closed(leg.at.hip, leg.turn.thigh, [-body.kneeInward * outward(side), -body.thigh, 0], body.shank, ankle, 1);
  const shank = compose(thigh, aboutX(bend));
  return { at: { hip: leg.at.hip, knee, ankle: add(knee, apply(shank, [0, -body.shank, 0])) }, turn: { thigh, shank, foot } };
}

/** A leg part of the way between two that start at the same hip: each joint goes its share, so the foot goes round and not straight. */
export function legBetween(body: Body, side: Side, from: Leg, to: Leg, part: number): Leg {
  const { hip } = from.at;
  const thigh = between(from.turn.thigh, to.turn.thigh, part);
  const shank = between(from.turn.shank, to.turn.shank, part);
  const knee = add(hip, apply(thigh, [-body.kneeInward * outward(side), -body.thigh, 0]));
  return { at: { hip, knee, ankle: add(knee, apply(shank, [0, -body.shank, 0])) }, turn: { thigh, shank, foot: between(from.turn.foot, to.turn.foot, part) } };
}

/** The forearm turned so that its thumb side follows the hand's, as far as it can. */
function turnedWith(hand: Turn, forearm: Turn, most: number): Turn {
  const thumb = apply(back(forearm), axis(hand, 2));
  return compose(forearm, aboutY(clamp(degrees(Math.atan2(thumb[0], thumb[2])), -most, most)));
}

/** The arm with its wrist there, the elbow in the plane it was in. */
export function armTo(body: Body, arm: Arm, wrist: Vec, hand: Turn): Arm {
  const { shoulder } = arm.at;
  const { turn: upperArm, bend, hinge: elbow } = closed(shoulder, arm.turn.upperArm, [0, -body.upperArm, 0], body.forearm, wrist, -1);
  const forearm = turnedWith(hand, compose(upperArm, aboutX(bend)), 95);
  return { at: { shoulder, elbow, wrist: add(elbow, apply(forearm, [0, -body.forearm, 0])) }, turn: { upperArm, forearm, hand } };
}

/** The arm with its elbow and its wrist there. */
export function armThrough(arm: Arm, elbow: Vec, wrist: Vec, hand: Turn): Arm {
  const { shoulder } = arm.at;
  const upper = unit(subtract(elbow, shoulder));
  const fore = unit(subtract(wrist, elbow));
  const across = (way: Vec): Vec => subtract(way, scale(upper, dot(way, upper)));
  // A straight arm bends no way of its own: it keeps the one it had.
  const bends = across(fore);
  const forward = unit(length(bends) < 0.12 ? add(bends, scale(across(axis(arm.turn.upperArm, 2)), 0.12)) : bends);
  const up = scale(upper, -1);
  const upperArm = turnFrom(cross(up, forward), up, forward);
  const bend = degrees(Math.acos(clamp(dot(upper, fore), -1, 1)));
  return { at: { shoulder, elbow, wrist }, turn: { upperArm, forearm: turnedWith(hand, compose(upperArm, aboutX(-bend)), 120), hand } };
}

/**
 * The elbow swung, `part` of the way (0 to 1) from where it is to `aim`, round the line from shoulder to
 * wrist: 0 is out to the side; 90 is above an arm that reaches forward, in front of one that hangs, below one
 * that reaches back. Measured from the body's own side, so that it never jumps as a hand passes under the
 * shoulder.
 */
export function elbowSwung(arm: Arm, side: Side, aim: number, part: number): Arm {
  const { shoulder, elbow, wrist } = arm.at;
  const o = outward(side);
  const line = unit(subtract(wrist, shoulder));
  const sideways = unit(subtract([o, 0, 0], scale(line, o * line[0])));
  const upward = scale(cross(line, sideways), o);
  const upper = subtract(elbow, shoulder);
  const now = degrees(Math.atan2(dot(upper, upward), dot(upper, sideways)));
  const swing = about(line, radians(o * (aim - now) * part));
  const { upperArm, forearm, hand } = arm.turn;
  return { at: { shoulder, elbow: add(shoulder, apply(swing, upper)), wrist }, turn: { upperArm: compose(swing, upperArm), forearm: compose(swing, forearm), hand } };
}

/** A hand with its fingers one way and its palm facing another. */
export function handTurn(side: Side, fingers: Vec, palm: Vec): Turn {
  const up = scale(unit(fingers), -1);
  const flat = subtract(palm, scale(up, dot(palm, up)));
  const left = scale(unit(flat), -outward(side));
  return turnFrom(left, up, cross(left, up));
}

/** Between two turns not far apart, by the ways their axes point. */
export function partWay(from: Turn, to: Turn, part: number): Turn {
  const up = unit(mixVec(axis(from, 1), axis(to, 1), part));
  const ahead = mixVec(axis(from, 2), axis(to, 2), part);
  const forward = unit(subtract(ahead, scale(up, dot(ahead, up))));
  return turnFrom(cross(up, forward), up, forward);
}
