/**
 * A movement settled on one body. First every key pose is settled and its angles corrected, so that the
 * movement starts and ends exactly in contact; then any moment between them is settled the same way.
 */

import { mix, type Vec } from '../../source/core/motion/space.ts';
import { holdsOf, settle, type Anchors, type Holds, type Setting, type Settled } from './settle.ts';
import { poseAt, stopAt, timelineOf, whereAt, type Timeline, type WholeKey } from './timeline.ts';

export interface Plan {
  readonly setting: Setting;
  readonly timeline: Timeline;
  readonly anchors: Anchors;
  readonly root: Vec;
}

export function planOf(setting: Setting, keys: readonly WholeKey[], start: Vec): Plan {
  const timeline = timelineOf(keys);
  const first = stopAt(timeline, 0);
  const settled = settle(setting, { pose: first.pose, root: start, holds: holdsOf(first) });
  const { anchors, root } = settled;
  const stops = timeline.stops.map((stop) => ({
    ...stop,
    pose: stop === first ? settled.pose : settle(setting, { pose: stop.pose, root, holds: holdsOf(stop), anchors, gone: stop.from / timeline.seconds }).pose,
  }));
  return { setting, timeline: { ...timeline, stops }, anchors, root };
}

/** How far a hold or a muscle has gone on the way to the next key pose: gently away from one, gently on to the other. */
export function between(timeline: Timeline, seconds: number, value: (key: WholeKey) => number): number {
  const { from, gone } = whereAt(timeline, seconds);
  return mix(value(stopAt(timeline, from)), value(stopAt(timeline, from + 1)), gone * gone * (3 - 2 * gone));
}

/** The body at a moment, resting on what holds it; the movement repeats. */
export function settledAt({ setting, timeline, anchors, root }: Plan, seconds: number): Settled {
  const now = (hold: keyof Holds): number => between(timeline, seconds, (key) => holdsOf(key)[hold]);
  const holds = { hands: now('hands'), seated: now('seated'), legDown: now('legDown') };
  return settle(setting, { pose: poseAt(timeline, seconds), root, holds, anchors, gone: (seconds / timeline.seconds) % 1, isKey: false });
}
