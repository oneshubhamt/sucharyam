/** One movement on one person: the furniture fitted to the body, the key poses fitted to both, and the body settled. */

import type { KeyPose, Movement } from '../../content/movements/movement.ts';
import { RELAXED, posePerson, type Person, type PosedPerson } from '../../source/core/motion/person.ts';
import { degrees } from '../../source/core/motion/space.ts';
import { bodyPoints } from './body-points.ts';
import { fit, type Fitted } from './fit.ts';
import { skinOf } from './patches.ts';
import { planOf, settledAt, type Plan } from './plan.ts';
import { fullPose, placeFigure } from './pose.ts';
import { stopAt, type WholeKey } from './timeline.ts';

export interface Stage {
  readonly person: Person;
  readonly movement: Movement;
  readonly fitted: Fitted;
  readonly plan: Plan;
}

const hangsFree = ({ hands = 1, pose }: WholeKey): boolean => hands < 1 && pose['left.shoulder.flex'] < 45;
/** A height by the 3 cm it is in. */
const slabOf = (y: number): number => Math.round(y / 3);

/**
 * Arms that hang free hang clear of the body and whatever is worn, by as much as this one needs: beyond the
 * widest that a standing body is at each height, its arms straight down included.
 */
function armsHungClear(person: Person, keys: readonly WholeKey[]): readonly WholeKey[] {
  if (!keys.some(hangsFree)) return keys;
  const skin = skinOf(person);
  const widest = new Map<number, number>();
  const standing = posePerson(person, placeFigure(person.body, fullPose({})));
  for (const { of, index } of bodyPoints(person)) {
    const [x, y] = standing.point(of, index);
    widest.set(slabOf(y), Math.max(widest.get(slabOf(y)) ?? 0, Math.abs(x)));
  }
  const clear = (out: number): boolean => {
    const frame = placeFigure(person.body, fullPose({ both: { 'shoulder.abduct': out, 'elbow.flex': 10 } }));
    const arm = (['left.elbow', 'left.forearm', 'left.palm'] as const).flatMap((patch) => skin.points(frame, patch, RELAXED));
    return arm.every(([x, y]) => x > (widest.get(slabOf(y)) ?? 0) + 0.6);
  };
  let out = 6;
  while (out < 26 && !clear(out)) out += 1;
  return keys.map((key) => (hangsFree(key) ? { ...key, pose: { ...key.pose, 'left.shoulder.abduct': out, 'right.shoulder.abduct': out } } : key));
}

/** The upper back is kept as it lay in the first key pose, but for a degree. */
function backKept(plan: (keys: readonly WholeKey[]) => Plan, keys: readonly WholeKey[]): readonly WholeKey[] {
  if (!keys.some(({ backAsFirst }) => backAsFirst)) return keys;
  const { pose: first } = stopAt(plan(keys).timeline, 0);
  const chest = first['pelvis.tilt'] + first['spine.flex'] - 1;
  return keys.map((key) => (key.backAsFirst === true ? { ...key, pose: { ...key.pose, 'spine.flex': chest - key.pose['pelvis.tilt'] } } : key));
}

/** A leg that lifts starts from where the bed holds it, so that it leaves without a jerk, and rises as far as is asked. */
function legLifted(plan: (keys: readonly WholeKey[]) => Plan, person: Person, written: readonly WholeKey[]): readonly WholeKey[] {
  const which = written.findIndex(({ lifts }) => lifts !== undefined);
  const lifts = written[which]?.lifts;
  if (lifts === undefined) return written;
  const skin = skinOf(person);
  const hip = `${lifts.side}.hip.flex` as const;
  const withHip = (key: WholeKey, angle: number): WholeKey => ({ ...key, pose: { ...key.pose, [hip]: angle } });
  const { timeline } = plan(written);
  let keys = written.map((key, index) => (index === which ? key : withHip(key, stopAt(timeline, index).pose[hip] - 0.3)));
  for (let i = 0; i < 4; i += 1) {
    const now = plan(keys);
    const height = (index: number): number => {
      const { frame, small } = settledAt(now, stopAt(now.timeline, index).from);
      return Math.min(...skin.points(frame, lifts.by, small).map(([, y]) => y));
    };
    const short = lifts.up - (height(which) - height(0));
    if (Math.abs(short) < 0.1) break;
    const leg = person.body.thigh + person.body.shank;
    keys = keys.map((key, index) => (index === which ? withHip(key, key.pose[hip] + degrees(short / leg)) : key));
  }
  return keys;
}

export function stageOf(person: Person, movement: Movement): Stage {
  const { contacts } = movement;
  const [first, ...others] = movement.keys.map((key: KeyPose): WholeKey => ({ ...key, pose: fullPose(key.pose) }));
  if (first === undefined) throw new Error('A movement needs key poses.');
  const fitted = fit(movement.furniture, { person, contacts, keys: [first, ...others] });
  const plan = (keys: readonly WholeKey[]): Plan => planOf({ skin: skinOf(person), supports: fitted.supports, contacts }, keys, fitted.start);
  const keys = legLifted(plan, person, backKept(plan, armsHungClear(person, [first, ...others])));
  return { person, movement, fitted, plan: plan(keys) };
}

/** The person as they are settled at a moment. */
export function posedAt({ person, plan }: Stage, seconds: number): PosedPerson {
  const { frame, small } = settledAt(plan, seconds);
  return posePerson(person, frame, small);
}

/** So many of its moments, evenly spread. */
export const moments = (stage: Stage, count: number): readonly number[] => Array.from({ length: count }, (_, index) => (stage.plan.timeline.seconds * (index + 0.5)) / count);
