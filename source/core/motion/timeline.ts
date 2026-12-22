/**
 * A movement in time (PLAN §10): its key poses, joined smoothly. Each angle follows a cubic between key
 * poses whose slopes are chosen so it never passes beyond the poses on either side (Fritsch and Carlson,
 * SIAM Journal on Numerical Analysis 17:238, 1980). So a movement whose key poses are inside a joint's
 * range is inside it all the way, it stops where a pose is held, and it flows through one that is not.
 */

import { LIMB_ANGLES, MIDDLE_ANGLES, SIDES, type AngleId, type KeyPose, type Motion, type Pose, type PoseSpec } from '../../domain/figure.ts';

export const ANGLE_IDS: readonly AngleId[] = [
  ...MIDDLE_ANGLES,
  ...SIDES.flatMap((side) => LIMB_ANGLES.map((angle): AngleId => `${side}.${angle}`)),
];

const isWhole = (pose: Partial<Pose>): pose is Pose => ANGLE_IDS.every((id) => pose[id] !== undefined);

function poseOf(value: (id: AngleId) => number): Pose {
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

interface Stop {
  readonly key: KeyPose;
  readonly pose: Pose;
  /** When it is reached, and when it is left. */
  readonly from: number;
  readonly until: number;
}

export interface Timeline {
  /** Seconds for the whole movement, back to where it began. */
  readonly seconds: number;
  readonly stops: readonly Stop[];
}

/** The movement starts as the first pose is held, and ends as it is reached again. */
export function timelineOf(motion: Motion): Timeline {
  let at = 0;
  const stops = motion.keys.map((key, index): Stop => {
    const from = index === 0 ? 0 : at + key.travel;
    at = from + key.hold;
    return { key, pose: fullPose(key.pose), from, until: at };
  });
  return { seconds: at + (motion.keys[0]?.travel ?? 0), stops };
}

/** The slope through a key pose: none where it is held or the angle turns back, else the gentler of the two sides' (weighted). */
function slope(before: number, after: number, beforeSeconds: number, afterSeconds: number, held: boolean): number {
  if (held || before * after <= 0) return 0;
  const a = 2 * afterSeconds + beforeSeconds;
  const b = afterSeconds + 2 * beforeSeconds;
  return (a + b) / (a / before + b / after);
}

/** The pose at a moment, `seconds` from the start; the movement repeats. */
export function poseAt(timeline: Timeline, seconds: number): Pose {
  const { stops } = timeline;
  const count = stops.length;
  const now = ((seconds % timeline.seconds) + timeline.seconds) % timeline.seconds;
  let index = count - 1;
  while (index > 0 && (stops[index]?.from ?? 0) > now) index -= 1;
  const stop = (at: number): Stop => {
    const found = stops[(at + count) % count];
    if (found === undefined) throw new Error('A movement needs key poses.');
    return found;
  };
  const [p0, p1, p2, p3] = [stop(index - 1), stop(index), stop(index + 1), stop(index + 2)];
  if (now <= p1.until || count === 1) return p1.pose;
  const seconds12 = p2.key.travel;
  const t = (now - p1.until) / seconds12;
  return poseOf((id) => {
    const [a, b] = [p1.pose[id], p2.pose[id]];
    if (a === b) return a;
    const rate = (b - a) / seconds12;
    const enter = slope((a - p0.pose[id]) / p1.key.travel, rate, p1.key.travel, seconds12, p1.key.hold > 0) * seconds12;
    const leave = slope(rate, (p3.pose[id] - b) / p3.key.travel, seconds12, p3.key.travel, p2.key.hold > 0) * seconds12;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * enter + (3 * t2 - 2 * t3) * b + (t3 - t2) * leave;
  });
}
