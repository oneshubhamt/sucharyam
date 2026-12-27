/** One movement on one person: the furniture fitted to the body, the key poses fitted to both, and the body settled. */

import type { KeyPose, Movement } from '../../content/movements/movement.ts';
import { posePerson, type Person, type PosedPerson } from '../../source/core/motion/person.ts';
import { degrees } from '../../source/core/motion/space.ts';
import { ARMS, armsShare, bodyPoints } from './body-points.ts';
import { fit, type Fitted } from './fit.ts';
import { skinOf } from './patches.ts';
import { bareArms } from './parts.ts';
import { planOf, settledAt, type Plan } from './plan.ts';
import { fullPose, placeFigure, type Pose } from './pose.ts';
import { loopOf, type Worn } from './strap.ts';
import { stopAt, type WholeKey } from './timeline.ts';

export interface Stage {
  readonly person: Person;
  readonly movement: Movement;
  readonly fitted: Fitted;
  readonly plan: Plan;
}

const hangsFree = ({ hands = 1, pose }: WholeKey): boolean => hands < 1 && pose['left.shoulder.flex'] < 45;
/** A pose with its arms this far out. */
const abducted = ({ pose }: WholeKey, out: number): Pose => ({ ...pose, 'left.shoulder.abduct': out, 'right.shoulder.abduct': out });
/** A place on the body's side, by the 3 cm squares it is in. */
const squareOf = (y: number, z: number): string => `${String(Math.round(y / 3))} ${String(Math.round(z / 3))}`;

/**
 * Arms that hang free hang clear of the body and whatever is worn, by as much as this one needs: beyond the
 * widest that the standing body, without its arms, is beside each point of them.
 */
function armsHungClear(person: Person, keys: readonly WholeKey[]): readonly WholeKey[] {
  if (!keys.some(hangsFree)) return keys;
  const widest = new Map<string, number>();
  const standing = posePerson(person, placeFigure(person.body, fullPose({})));
  for (const { of, index } of bodyPoints(person).filter((point) => armsShare(point) < ARMS)) {
    const [x, y, z] = standing.point(of, index);
    const square = squareOf(y, z);
    widest.set(square, Math.max(widest.get(square) ?? 0, Math.abs(x)));
  }
  // The shirt gives, and the flesh of the upper arm, by a little less than the check allows.
  const arm = bareArms(person).filter(({ side }) => side === 'left').flatMap(({ points, gives }) => points.map((point) => ({ ...point, gives: gives * 0.8 })));
  const clear = (key: WholeKey, out: number): boolean => {
    const frame = placeFigure(person.body, abducted(key, out));
    const hung = posePerson(person, frame);
    return arm.every(({ of, index, gives }) => {
      const [x, y, z] = hung.point(of, index);
      return x > (widest.get(squareOf(y, z)) ?? 0) - gives;
    });
  };
  // As far out in one key pose as in the next, so that arms that swing do not flap.
  const hanging = keys.filter(hangsFree);
  let out = 6;
  while (out < 26 && !hanging.every((key) => clear(key, out))) out += 1;
  return keys.map((key) => (hangsFree(key) ? { ...key, pose: abducted(key, out) } : key));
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
  const written = movement.keys.map((key: KeyPose): WholeKey => ({ ...key, pose: fullPose(key.pose) }));
  const hung = armsHungClear(person, written);
  const fitted = fit(movement.furniture, { person, contacts, keys: hung });
  const strap: Worn | undefined = movement.strap && { person, loop: loopOf(person, movement.strap), hands: contacts.flatMap((contact) => (contact.do === 'draw' ? [contact.side] : [])) };
  const plan = (keys: readonly WholeKey[]): Plan => planOf({ skin: skinOf(person), supports: fitted.supports, contacts, strap }, keys, fitted.start);
  const keys = legLifted(plan, person, backKept(plan, hung));
  return { person, movement, fitted, plan: plan(keys) };
}

/** The person as they are settled at a moment. */
export function posedAt({ person, plan }: Stage, seconds: number): PosedPerson {
  const { frame, small } = settledAt(plan, seconds);
  return posePerson(person, frame, small);
}

/** So many of its moments, evenly spread. */
export const moments = (stage: Stage, count: number): readonly number[] => Array.from({ length: count }, (_, index) => (stage.plan.timeline.seconds * (index + 0.5)) / count);
