/**
 * Where every joint is, from a pose and a body (PLAN §10), and the feet kept where they are planted. A
 * figure is worked out from the pelvis outward; with feet planted, the pelvis is then placed so the feet
 * meet the ground where they stood in the first key pose, and each leg is closed onto its foot exactly
 * (hip, knee and ankle change by what that needs, usually nothing).
 */

import { SIDES, type AngleId, type Body, type JointId, type LimbAngle, type Motion, type Pose, type Side } from '../../domain/figure.ts';
import { NONE, aboutX, aboutY, aboutZ, add, apply, axis, back, carry, clamp, degrees, dot, scale, subtract, compose, type Turn, type Vec } from './space.ts';
import { poseAt, timelineOf, type Timeline } from './timeline.ts';

export interface Limb<Joint extends string, Segment extends string> {
  readonly at: Readonly<Record<Joint, Vec>>;
  readonly turn: Readonly<Record<Segment, Turn>>;
}
export type Leg = Limb<'hip' | 'knee' | 'ankle', 'thigh' | 'shank' | 'foot'>;
export type Arm = Limb<'shoulder' | 'elbow' | 'wrist', 'upperArm' | 'forearm' | 'hand'>;
export type Trunk = Limb<'pelvis' | 'waist' | 'ribs' | 'neck' | 'skull', 'pelvis' | 'waist' | 'chest' | 'neck' | 'head'>;

/** The whole figure at one moment. */
export interface Frame {
  readonly body: Body;
  readonly trunk: Trunk;
  readonly legs: Readonly<Record<Side, Leg>>;
  readonly arms: Readonly<Record<Side, Arm>>;
}

export const outward = (side: Side): 1 | -1 => (side === 'left' ? 1 : -1);
const up = (by: number): Vec => [0, by, 0];
const both = <T>(make: (side: Side) => T): Readonly<Record<Side, T>> => ({ left: make('left'), right: make('right') });

/** A ball joint's rotation: flexion, then abduction, then rotation outward, each about the limb's own axes. */
const ball = (flex: number, abduct: number, rotate: number, side: Side): Turn =>
  compose(aboutX(-flex), compose(aboutZ(abduct * outward(side)), aboutY(rotate * outward(side))));

/** A stretch of the trunk: bent forward, sideways and turned. */
const bent = (flex: number, bend: number, turn: number): Turn => compose(aboutY(turn), compose(aboutX(flex), aboutZ(-bend)));

const thighOf = (body: Body, side: Side): Vec => [-body.kneeInward * outward(side), -body.thigh, 0];

/** How every segment is turned: with the body's lengths and where the hips are, the whole figure. */
export interface Turns {
  readonly trunk: Trunk['turn'];
  readonly legs: Readonly<Record<Side, Leg['turn']>>;
  readonly arms: Readonly<Record<Side, Arm['turn']>>;
}

function turnsOf(pose: Pose): Turns {
  const pelvis = bent(pose['pelvis.tilt'], pose['pelvis.lean'], pose['pelvis.turn']);
  const halfSpine = bent(pose['spine.flex'] / 2, pose['spine.bend'] / 2, pose['spine.turn'] / 2);
  const halfNeck = bent(pose['neck.flex'] / 2, pose['neck.bend'] / 2, pose['neck.turn'] / 2);
  const waist = compose(pelvis, halfSpine);
  const chest = compose(waist, halfSpine);
  const neck = compose(chest, halfNeck);
  const angle = (side: Side, name: LimbAngle): number => pose[`${side}.${name}` satisfies AngleId];
  return {
    trunk: { pelvis, waist, chest, neck, head: compose(neck, halfNeck) },
    legs: both((side) => {
      const thigh = compose(pelvis, ball(angle(side, 'hip.flex'), angle(side, 'hip.abduct'), angle(side, 'hip.rotate'), side));
      const shank = compose(thigh, aboutX(angle(side, 'knee.flex')));
      return { thigh, shank, foot: compose(shank, aboutX(-angle(side, 'ankle.flex'))) };
    }),
    arms: both((side) => {
      const upperArm = compose(chest, ball(angle(side, 'shoulder.flex'), angle(side, 'shoulder.abduct'), angle(side, 'shoulder.rotate'), side));
      const forearm = compose(upperArm, compose(aboutX(-angle(side, 'elbow.flex')), aboutY(angle(side, 'forearm.turn') * outward(side))));
      return { upperArm, forearm, hand: compose(forearm, aboutX(-angle(side, 'wrist.flex'))) };
    }),
  };
}

/** The figure with its hip joints' middle at `root`, each segment turned as given. */
export function frameFrom(body: Body, turns: Turns, root: Vec): Frame {
  const { trunk } = turns;
  const waist = add(root, apply(trunk.pelvis, up(body.pelvis)));
  const ribs = add(waist, apply(trunk.waist, up(body.waist)));
  const neck = add(ribs, apply(trunk.chest, up(body.chest)));
  return {
    body,
    trunk: { at: { pelvis: root, waist, ribs, neck, skull: add(neck, apply(trunk.neck, up(body.neck))) }, turn: trunk },
    legs: both((side) => {
      const turn = turns.legs[side];
      const hip = add(root, apply(trunk.pelvis, [body.hipHalf * outward(side), 0, 0]));
      const knee = add(hip, apply(turn.thigh, thighOf(body, side)));
      return { at: { hip, knee, ankle: add(knee, apply(turn.shank, up(-body.shank))) }, turn };
    }),
    arms: both((side) => {
      const turn = turns.arms[side];
      const shoulder = add(neck, apply(trunk.chest, [body.shoulderHalf * outward(side), -body.shoulderDrop, 0]));
      const elbow = add(shoulder, apply(turn.upperArm, up(-body.upperArm)));
      return { at: { shoulder, elbow, wrist: add(elbow, apply(turn.forearm, up(-body.forearm))) }, turn };
    }),
  };
}

/** Where one joint is. */
export function jointAt({ trunk, legs, arms }: Frame, id: JointId): Vec {
  if (id === 'head') return trunk.at.skull;
  const side = id.startsWith('left') ? 'left' : 'right';
  const joint = id.slice(side.length + 1);
  const found = new Map<string, Vec>(Object.entries({ ...legs[side].at, ...arms[side].at })).get(joint);
  if (found === undefined) throw new Error(`${id} is not a joint of the figure.`);
  return found;
}

/** The figure in a pose, its hip joints' middle at `root`. */
export const placeFigure = (body: Body, pose: Pose, root: Vec = NONE): Frame => frameFrom(body, turnsOf(pose), root);

/** Where a planted foot stays: its ankle, and how the foot is turned. */
interface Foothold {
  readonly ankle: Vec;
  readonly foot: Turn;
}

/** A planted foot is flat on the ground, turned the way the pose turns it. */
function footholdOf(frame: Frame, side: Side): Foothold {
  const leg = frame.legs[side];
  const forward = axis(leg.turn.foot, 2);
  return {
    ankle: [leg.at.ankle[0], frame.body.ankleHeight, leg.at.ankle[2]],
    foot: aboutY(degrees(Math.atan2(forward[0], forward[2]))),
  };
}

/** The leg from its hip to its foothold: the knee bends as far as the distance needs, in the plane the pose bent it. */
function closeLeg(body: Body, leg: Leg, side: Side, hold: Foothold): Leg {
  const reach = subtract(hold.ankle, leg.at.hip);
  const thigh = thighOf(body, side);
  const straightest = body.shank * body.shank + dot(thigh, thigh);
  const cosine = (dot(reach, reach) - straightest) / (2 * body.thigh * body.shank);
  const bend = degrees(Math.acos(clamp(cosine, -1, 1)));
  const whole = add(thigh, apply(aboutX(bend), up(-body.shank)));
  const turned = compose(carry(apply(leg.turn.thigh, whole), reach), leg.turn.thigh);
  const knee = add(leg.at.hip, apply(turned, thigh));
  const shank = compose(turned, aboutX(bend));
  return {
    at: { hip: leg.at.hip, knee, ankle: add(knee, apply(shank, up(-body.shank))) },
    turn: { thigh: turned, shank, foot: hold.foot },
  };
}

export interface Plan {
  readonly motion: Motion;
  readonly body: Body;
  readonly timeline: Timeline;
  readonly holds: Readonly<Partial<Record<Side, Foothold>>>;
}

/** What a movement needs worked out once for a body, before it is played. */
export function planMotion(motion: Motion, body: Body): Plan {
  const timeline = timelineOf(motion);
  const first = placeFigure(body, poseAt(timeline, 0));
  const holds: Partial<Record<Side, Foothold>> = {};
  for (const side of motion.planted) holds[side] = footholdOf(first, side);
  return { motion, body, timeline, holds };
}

/** The figure at a moment of the movement. */
export function frameAt(plan: Plan, seconds: number): Frame {
  const pose = poseAt(plan.timeline, seconds);
  const loose = placeFigure(plan.body, pose);
  const gaps = SIDES.flatMap((side) => {
    const hold = plan.holds[side];
    return hold === undefined ? [] : [subtract(hold.ankle, loose.legs[side].at.ankle)];
  });
  if (gaps.length === 0) return loose;
  const root = scale(gaps.reduce(add, NONE), 1 / gaps.length);
  const placed = placeFigure(plan.body, pose, root);
  const close = (side: Side): Leg => {
    const hold = plan.holds[side];
    return hold === undefined ? placed.legs[side] : closeLeg(plan.body, placed.legs[side], side, hold);
  };
  return { ...placed, legs: both(close) };
}

/** When each key pose is reached. */
export const momentOf = (plan: Plan, key: number): number => plan.timeline.stops[key]?.from ?? 0;

/** The angles of a leg as it really is, once its foot is planted. */
export function legAngles(frame: Frame, side: Side): Readonly<Record<'hip.flex' | 'hip.abduct' | 'hip.rotate' | 'knee.flex' | 'ankle.flex', number>> {
  const { turn } = frame.legs[side];
  const hip = compose(back(frame.trunk.turn.pelvis), turn.thigh);
  const knee = compose(back(turn.thigh), turn.shank);
  const ankle = compose(back(turn.shank), turn.foot);
  return {
    'hip.flex': degrees(-Math.atan2(hip[2][1], hip[1][1])),
    'hip.abduct': degrees(-Math.asin(clamp(hip[0][1], -1, 1))) * outward(side),
    'hip.rotate': degrees(Math.atan2(hip[0][2], hip[0][0])) * outward(side),
    'knee.flex': degrees(Math.atan2(knee[2][1], knee[1][1])),
    'ankle.flex': degrees(-Math.atan2(ankle[2][1], ankle[1][1])),
  };
}

