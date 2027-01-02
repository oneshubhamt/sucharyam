/** Arms and legs closed on to a place, their bones keeping their length. */

import { outward, type Arm, type Frame, type Leg } from '../../source/core/motion/skeleton.ts';
import { about, aboutX, aboutY, add, apply, axis, back, between, carry, clamp, compose, cross, degrees, dot, length, mix, radians, scale, subtract, unit, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Body, Side } from '../../source/domain/figure.ts';
import { swungOn } from './pose.ts';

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

/** The forearm, turned about its length until the hand is only bent on it, forward or to a side: no wrist twists. */
const rolledWith = (hand: Turn, forearm: Turn): Turn => compose(carry(axis(hand, 1), axis(forearm, 1)), hand);

/** The arm with its wrist there, the elbow in the plane it was in. */
export function armTo(body: Body, arm: Arm, wrist: Vec, hand: Turn): Arm {
  const { shoulder } = arm.at;
  const { turn: upperArm, bend, hinge: elbow } = closed(shoulder, arm.turn.upperArm, [0, -body.upperArm, 0], body.forearm, wrist, -1);
  const forearm = compose(upperArm, aboutX(bend));
  return { at: { shoulder, elbow, wrist: add(elbow, apply(forearm, [0, -body.forearm, 0])) }, turn: { upperArm, forearm: rolledWith(hand, forearm), hand } };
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
  return { at: { shoulder, elbow, wrist }, turn: { upperArm, forearm: rolledWith(hand, compose(upperArm, aboutX(-bend))), hand } };
}

/**
 * Where the elbow is round the line from shoulder to wrist, whichever way the body lies: 0 is out to its own side; -90 is
 * below an arm that reaches forward and behind one that hangs. No elbow is up in front of the face, where it turns over
 * from 120 to -240.
 */
export function swingOf(chest: Turn, { at: { shoulder, wrist }, turn: { upperArm } }: Arm, side: Side): number {
  const line = unit(subtract(wrist, shoulder));
  const out = scale(axis(chest, 0), outward(side));
  const sideways = unit(subtract(out, scale(line, dot(out, line))));
  // An elbow points away from where its forearm bends to, even when the arm is straight.
  const points = scale(axis(upperArm, 2), -1);
  const swing = degrees(Math.atan2(outward(side) * dot(points, cross(line, sideways)), dot(points, sideways)));
  return swing > 120 ? swing - 360 : swing;
}

/** The elbow swung round to there. */
export function elbowSwung(chest: Turn, arm: Arm, side: Side, aim: number): Arm {
  const { shoulder, elbow, wrist } = arm.at;
  const swing = about(unit(subtract(wrist, shoulder)), radians(outward(side) * (aim - swingOf(chest, arm, side))));
  const { upperArm, forearm, hand } = arm.turn;
  return { at: { shoulder, elbow: add(shoulder, apply(swing, subtract(elbow, shoulder))), wrist }, turn: { upperArm: compose(swing, upperArm), forearm: rolledWith(hand, compose(swing, forearm)), hand } };
}

/** A hand with its fingers one way and its palm facing another. */
export function handTurn(side: Side, fingers: Vec, palm: Vec): Turn {
  const up = scale(unit(fingers), -1);
  const flat = subtract(palm, scale(up, dot(palm, up)));
  const left = scale(unit(flat), -outward(side));
  return turnFrom(left, up, cross(left, up));
}

/** How far a forearm is turned about its length on its upper arm, in degrees outward. */
const rollOf = ({ turn }: Arm, side: Side): number => swungOn(turn.upperArm, turn.forearm, side)[2];

/** A forearm turned so far about its length. */
const rolled = (upperArm: Turn, forearm: Turn, side: Side, roll: number): Turn => compose(compose(carry(axis(upperArm, 1), axis(forearm, 1)), upperArm), aboutY(roll * outward(side)));

/** The arm with its forearm turned so far, and its hand straight on from that. */
export function handStraight({ at, turn: { upperArm, forearm } }: Arm, side: Side, roll: number): Arm {
  const hand = rolled(upperArm, forearm, side, roll);
  return { at, turn: { upperArm, forearm: hand, hand } };
}

/** How a hand is bent on its forearm. */
const onForearm = ({ turn }: Arm): Turn => compose(back(turn.forearm), turn.hand);

/** An arm on its way (0 to 1) from one that hangs or reaches free to one that holds something, its wrist there: the elbow swings, the forearm turns and the wrist bends little by little, so that none goes further than at either end. */
export function armOnTheWay({ body, trunk: { turn: { chest } } }: Frame, side: Side, free: Arm, held: Arm, wrist: Vec, { elbow, hand }: { readonly elbow: number; readonly hand: number }): Arm {
  const swing = mix(swingOf(chest, free, side), swingOf(chest, held, side), elbow);
  const { at, turn: { upperArm, forearm: before } } = elbowSwung(chest, armTo(body, free, wrist, free.turn.hand), side, swing);
  const forearm = rolled(upperArm, before, side, mix(rollOf(free, side), rollOf(held, side), hand));
  return { at, turn: { upperArm, forearm, hand: compose(forearm, between(onForearm(free), onForearm(held), hand)) } };
}
