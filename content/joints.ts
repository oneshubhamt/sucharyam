/**
 * How far each joint normally moves, in degrees from standing: the outer bounds of any exercise's own
 * ranges (PLAN §10). The figures are the American Academy of Orthopaedic Surgeons' (Joint Motion: Method
 * of Measuring and Recording, 1965), as commonly reprinted; the book itself was not read. An older or
 * painful joint has less, which is why each exercise states its own. `pelvis` angles turn the whole body
 * in the room, so they have no limit here.
 */

import type { Range } from '../source/domain/exercise.ts';
import type { JointAngle } from '../source/domain/figure.ts';

export const NORMAL_RANGES: Readonly<Record<Exclude<JointAngle, `pelvis.${string}`>, Range>> = {
  'spine.flex': [-25, 80],
  'spine.turn': [-45, 45],
  'spine.bend': [-35, 35],
  'neck.flex': [-45, 45],
  'neck.turn': [-60, 60],
  'neck.bend': [-45, 45],
  'hip.flex': [-30, 120],
  'hip.abduct': [-30, 45],
  'hip.rotate': [-45, 45],
  'knee.flex': [0, 135],
  'ankle.flex': [-50, 20],
  'shoulder.flex': [-60, 180],
  'shoulder.abduct': [0, 180],
  'shoulder.rotate': [-70, 90],
  'elbow.flex': [0, 150],
  'forearm.turn': [-80, 80],
  'wrist.flex': [-70, 80],
};
