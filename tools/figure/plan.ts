/**
 * A movement settled on one body. First every key pose is settled and its angles corrected, so that the
 * movement starts and ends exactly in contact; then any moment between them is settled the same way.
 */

import { mix, type Vec } from '../../source/core/motion/space.ts';
import { handsEased, holdsOf, settle, type Anchors, type Holds, type Setting, type Settled, type Unsettled } from './settle.ts';
import { stoodAt, type Stood } from './stand.ts';
import { poseAt, stopAt, timelineOf, whereAt, type Stop, type Timeline, type WholeKey } from './timeline.ts';

export interface Plan {
  readonly setting: Setting;
  readonly timeline: Timeline;
  readonly anchors: Anchors;
  readonly root: Vec;
}

/** Where the feet are of whoever steps. */
const steppedTo = ({ contacts, supports }: Setting, timeline: Timeline, seconds: number): Stood | undefined => (contacts.some((contact) => contact.do === 'stand') ? stoodAt(timeline, supports, seconds) : undefined);

export function planOf(setting: Setting, keys: readonly WholeKey[], start: Vec): Plan {
  const timeline = timelineOf(keys);
  const first = stopAt(timeline, 0);
  const settled = settle(setting, { pose: first.pose, root: start, holds: holdsOf(first), stood: steppedTo(setting, timeline, 0) });
  const { anchors, root } = settled;
  const unsettled = (stop: Stop): Unsettled => ({ pose: stop.pose, root, holds: holdsOf(stop), anchors, gone: stop.from / timeline.seconds, stood: steppedTo(setting, timeline, stop.from) });
  const stops = timeline.stops.map((stop) => ({ ...stop, pose: stop === first ? settled.pose : settle(setting, unsettled(stop)).pose }));
  return { setting: handsEased(setting, stops.filter(({ hands = 1 }) => hands === 1).map(unsettled)), timeline: { ...timeline, stops }, anchors, root };
}

/** How far a hold or a muscle has gone on the way to the next key pose: gently away from one, gently on to the other. */
export function between(timeline: Timeline, seconds: number, value: (key: WholeKey) => number): number {
  const { from, gone } = whereAt(timeline, seconds);
  return mix(value(stopAt(timeline, from)), value(stopAt(timeline, from + 1)), gone * gone * (3 - 2 * gone));
}

/** The body at a moment, resting on what holds it; the movement repeats. */
export function settledAt({ setting, timeline, anchors, root }: Plan, seconds: number): Settled {
  const now = (hold: keyof Holds): number => between(timeline, seconds, (key) => holdsOf(key)[hold]);
  const holds = { hands: now('hands'), seated: now('seated'), legDown: now('legDown'), breath: now('breath') };
  return settle(setting, { pose: poseAt(timeline, seconds), root, holds, anchors, gone: (seconds / timeline.seconds) % 1, stood: steppedTo(setting, timeline, seconds), isKey: false });
}
