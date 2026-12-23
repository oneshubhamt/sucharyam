/**
 * A pose: an angle at every joint. What movements are written in, so that one can be worked out for every
 * body; and a leg's angles read back from how it is placed.
 */

import type { AngleId, PoseSpec } from '../../content/movements/movement.ts';
import { forBoth, frameFrom, outward, type Frame, type Turns } from '../../source/core/motion/skeleton.ts';
import { NONE, aboutX, aboutY, aboutZ, back, clamp, compose, degrees, type Turn, type Vec } from '../../source/core/motion/space.ts';
import { LIMB_ANGLES, MIDDLE_ANGLES, SIDES, type Body, type LimbAngle, type Side } from '../../source/domain/figure.ts';

export type Pose = Readonly<Record<AngleId, number>>;

export const ANGLE_IDS: readonly AngleId[] = [...MIDDLE_ANGLES, ...SIDES.flatMap((side) => LIMB_ANGLES.map((angle) => `${side}.${angle}` as const))];

const isWhole = (pose: Partial<Pose>): pose is Pose => ANGLE_IDS.every((id) => pose[id] !== undefined);

/** The pose with this value at each angle. */
export function poseOf(value: (id: AngleId) => number): Pose {
  const pose: Partial<Record<AngleId, number>> = {};
  for (const id of ANGLE_IDS) pose[id] = value(id);
  if (!isWhole(pose)) throw new Error('A pose sets every angle.');
  return pose;
}

/** Every angle of a written pose. */
export function fullPose(spec: PoseSpec): Pose {
  const given = new Map<string, number>(Object.entries(spec.middle ?? {}));
  for (const side of SIDES) {
    for (const [angle, value] of Object.entries({ ...spec.both, ...spec[side] })) given.set(`${side}.${angle}`, value);
  }
  return poseOf((id) => given.get(id) ?? 0);
}

/** A ball joint's rotation: flexion, then abduction, then rotation outward, each about the limb's own axes. */
const ball = (flex: number, abduct: number, rotate: number, side: Side): Turn =>
  compose(aboutX(-flex), compose(aboutZ(abduct * outward(side)), aboutY(rotate * outward(side))));

/** A stretch of the trunk: bent forward, sideways and turned. */
const bent = (flex: number, bend: number, turn: number): Turn => compose(aboutY(turn), compose(aboutX(flex), aboutZ(-bend)));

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
    legs: forBoth((side) => {
      const thigh = compose(pelvis, ball(angle(side, 'hip.flex'), angle(side, 'hip.abduct'), angle(side, 'hip.rotate'), side));
      const shank = compose(thigh, aboutX(angle(side, 'knee.flex')));
      return { thigh, shank, foot: compose(shank, aboutX(-angle(side, 'ankle.flex'))) };
    }),
    arms: forBoth((side) => {
      const upperArm = compose(chest, ball(angle(side, 'shoulder.flex'), angle(side, 'shoulder.abduct'), angle(side, 'shoulder.rotate'), side));
      const forearm = compose(upperArm, compose(aboutX(-angle(side, 'elbow.flex')), aboutY(angle(side, 'forearm.turn') * outward(side))));
      return { upperArm, forearm, hand: compose(forearm, aboutX(-angle(side, 'wrist.flex'))) };
    }),
  };
}

/** The figure in a pose, its hip joints' middle at `root`. */
export const placeFigure = (body: Body, pose: Pose, root: Vec = NONE): Frame => frameFrom(body, turnsOf(pose), root);

/** The angles of a leg as it is, as a physiotherapist measures them. */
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
