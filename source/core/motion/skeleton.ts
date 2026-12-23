/**
 * Where every joint is (PLAN §10): from how each segment is turned, worked out from the pelvis outward.
 */

import type { Body, JointId, Side } from '../../domain/figure.ts';
import { add, apply, type Turn, type Vec } from './space.ts';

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
export const forBoth = <T>(make: (side: Side) => T): Readonly<Record<Side, T>> => ({ left: make('left'), right: make('right') });

const thighOf = (body: Body, side: Side): Vec => [-body.kneeInward * outward(side), -body.thigh, 0];

/** How every segment is turned: with the body's lengths and where the hips are, the whole figure. */
export interface Turns {
  readonly trunk: Trunk['turn'];
  readonly legs: Readonly<Record<Side, Leg['turn']>>;
  readonly arms: Readonly<Record<Side, Arm['turn']>>;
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
    legs: forBoth((side) => {
      const turn = turns.legs[side];
      const hip = add(root, apply(trunk.pelvis, [body.hipHalf * outward(side), 0, 0]));
      const knee = add(hip, apply(turn.thigh, thighOf(body, side)));
      return { at: { hip, knee, ankle: add(knee, apply(turn.shank, up(-body.shank))) }, turn };
    }),
    arms: forBoth((side) => {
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
