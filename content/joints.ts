/**
 * How far each joint goes, in degrees from standing: the outer bounds of any exercise's own ranges, and of the figure in
 * all of them (PLAN §10). The trunk's, the legs' and the shoulder's are the American Academy of Orthopaedic Surgeons'
 * (Joint Motion: Method of Measuring and Recording, 1965), as commonly reprinted; the book itself was not read. The
 * forearm and the wrist are held closer than its 80, 70 and 80, 30 and 20, for older people have less, and everybody copies
 * the picture; where each number comes from stands beside it. An older or painful joint may have less still, which is why
 * each exercise states its own. `pelvis` angles turn the whole body in the room, so they have no limit here.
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
  // Across the chest healthy adults went 49 by themselves (a table in Open Orthopaedics Journal 2013, doi 10.2174/1874325001307010310); the
  // range of motion chart of Washington State (DSHS 13-585A, 2014) calls 30 whole. Between the two: ours.
  'shoulder.abduct': [-40, 180],
  'shoulder.rotate': [-70, 90],
  'elbow.flex': [0, 150],
  // Healthy people of 47 to 68 turned it 75 each way by themselves (Srivanitchapoom 2016, doi 10.1016/j.jht.2016.02.001).
  'forearm.turn': [-75, 75],
  // 60 back and 54 forward do every daily task (Ryu 1991, doi 10.1016/0363-5023(91)90006-w); people of 47 to 68 had 55 back.
  'wrist.flex': [-60, 60],
  // Of 30 to the little finger and 20 to the thumb (the same chart), less what a wrist loses when it is bent back too: ours.
  'wrist.side': [-25, 15],
};
