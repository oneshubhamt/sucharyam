/**
 * A movement in time (PLAN §10): its key poses, joined smoothly. Each angle follows a cubic between key
 * poses whose slopes are chosen so it never passes beyond the poses on either side (Fritsch and Carlson,
 * SIAM Journal on Numerical Analysis 17:238, 1980). So a movement whose key poses are inside a joint's
 * range is inside it all the way, it stops where a pose is held, and it flows through one that is not.
 */

import type { KeyPose } from '../../content/movements/movement.ts';
import { poseOf, type Pose } from './pose.ts';

/** A key pose with every angle filled in. */
export type WholeKey = Omit<KeyPose, 'pose'> & { readonly pose: Pose };
/** A key pose in time: when it is reached, and when it is left. */
export type Stop = WholeKey & { readonly from: number; readonly until: number };

export interface Timeline {
  /** Seconds for the whole movement, back to where it began. */
  readonly seconds: number;
  readonly stops: readonly Stop[];
}

/** The movement starts as the first pose is held, and ends as it is reached again. */
export function timelineOf(keys: readonly WholeKey[]): Timeline {
  let at = 0;
  const stops = keys.map((key, index): Stop => {
    const from = index === 0 ? 0 : at + key.travel;
    at = from + key.hold;
    return { ...key, from, until: at };
  });
  return { seconds: at + (keys[0]?.travel ?? 0), stops };
}

export function stopAt({ stops }: Timeline, index: number): Stop {
  const found = stops.at(index % stops.length);
  if (found === undefined) throw new Error('A movement needs key poses.');
  return found;
}

/** The key pose last reached, by its number, and how far (0 to 1) the movement has gone from it to the next. */
export function whereAt(timeline: Timeline, seconds: number): { readonly from: number; readonly gone: number } {
  const now = ((seconds % timeline.seconds) + timeline.seconds) % timeline.seconds;
  let from = timeline.stops.length - 1;
  while (from > 0 && stopAt(timeline, from).from > now) from -= 1;
  const since = now - stopAt(timeline, from).until;
  return { from, gone: since <= 0 ? 0 : since / stopAt(timeline, from + 1).travel };
}

/** The slope through a key pose: none where it is held or the angle turns back, else the gentler of the two sides' (weighted). */
function slope(before: number, after: number, beforeSeconds: number, afterSeconds: number, held: boolean): number {
  if (held || before * after <= 0) return 0;
  const a = 2 * afterSeconds + beforeSeconds;
  const b = afterSeconds + 2 * beforeSeconds;
  return (a + b) / (a / before + b / after);
}

/** Any number that key poses give, at a moment `seconds` from the start; the movement repeats. */
export function valuesAt(timeline: Timeline, seconds: number): (value: (key: WholeKey) => number) => number {
  const { from, gone: t } = whereAt(timeline, seconds);
  const [p0, p1, p2, p3] = [stopAt(timeline, from - 1), stopAt(timeline, from), stopAt(timeline, from + 1), stopAt(timeline, from + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  return (value) => {
    const [a, b] = [value(p1), value(p2)];
    if (t === 0 || a === b) return a;
    const rate = (b - a) / p2.travel;
    const enter = slope((a - value(p0)) / p1.travel, rate, p1.travel, p2.travel, p1.hold > 0) * p2.travel;
    const leave = slope(rate, (value(p3) - b) / p3.travel, p2.travel, p3.travel, p2.hold > 0) * p2.travel;
    return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * enter + (3 * t2 - 2 * t3) * b + (t3 - t2) * leave;
  };
}

/** The pose at a moment. */
export function poseAt(timeline: Timeline, seconds: number): Pose {
  const now = valuesAt(timeline, seconds);
  return poseOf((id) => now(({ pose }) => pose[id]));
}
