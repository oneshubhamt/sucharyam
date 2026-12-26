/** The contacts of an arm: laid down whole, or its hand laid flat with the elbow in the air. */

import type { Contact, LimbPatch } from '../../content/movements/movement.ts';
import type { Small } from '../../source/core/motion/person.ts';
import { outward, type Arm, type Frame } from '../../source/core/motion/skeleton.ts';
import { aboutX, add, apply, clamp, compose, mixVec, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { HAND_SINKS, closeHand, layHand, toSpot } from './flat-hand.ts';
import { armThrough, armTo, elbowSwung, handTurn, partWay, withArm } from './limbs.ts';
import type { Skin } from './patches.ts';
import { furthest } from './solve.ts';
import { clearance, type Support } from './supports.ts';

type ArmContact = Extract<Contact, { do: 'arm' }>;
type HandContact = Extract<Contact, { do: 'hand' }>;
type HoldContact = Extract<Contact, { do: 'hold' }>;
interface Laid {
  readonly frame: Frame;
  readonly small: Small;
}

/** Near enough (cm) to stop at: moving one end of the arm moves the shoulder, and so the other end. */
const NEAR_ENOUGH = 0.03;
/** How deep (cm) a whole arm's hand goes at most. */
const HAND_OF_ARM_SINKS = 0.3;
/** Between holding and hanging free, a hand is lifted clear of the edge of what it held: about 9 cm at most, its turn trailing behind its place. */
const GOES_OVER = 12;
const TURN_TRAILS = 2.2;
/** A hand that grips is in its place by so much of the way; for the rest its fingers close, which on the way would go through what they are to hold. */
const IN_PLACE = 0.9;
/** The furthest that fingers bend (as `Small.grip`) to lie on something round. */
const DRAPES = 0.3;
/** What of a hand meets what it lies on first: on something round, any of it may. */
const TOUCHES = { flat: ['hand.heel', 'knuckles'], round: ['hand.heel', 'knuckles', 'palm', 'thumb'] } as const satisfies Readonly<Record<string, readonly LimbPatch[]>>;

/** A way written for the left hand, seen from above. */
const forSide = (side: Side, way: Vec): Vec => unit([way[0] * outward(side), 0, way[2]]);
const gripping = (small: Small, side: Side, grip: number): Small => ({ ...small, grip: { ...small.grip, [side]: grip } });

/** Lays a whole arm down: the elbow meets the surface, then the hand, flat. */
export function armLaid(skin: Skin, { top, handAt }: Support, { frame, small: loose }: Laid, { side, upper, fore, palm, sink }: ArmContact): Laid {
  const { upperArm, forearm } = skin.body;
  const [upperWay, foreWay] = [forSide(side, upper), forSide(side, fore)];
  const hand = layHand(skin, side, palm, foreWay);
  const small = gripping(loose, side, hand.grip);
  const free = frame.arms[side];
  let laid = frame;
  let shift = skin.shoulderShift(frame, side);
  let elbowHigh = free.at.elbow[1] + shift[1];
  let wristHigh: number | null = null;
  for (let i = 0; i < 6; i += 1) {
    const shoulder = add(free.at.shoulder, shift);
    elbowHigh = clamp(elbowHigh, shoulder[1] - upperArm * 0.999, shoulder[1] + upperArm * 0.5);
    const out = Math.sqrt(Math.max(0, upperArm ** 2 - (elbowHigh - shoulder[1]) ** 2));
    let [x, , z] = scale(upperWay, out);
    if (handAt !== undefined) {
      // On a rail, the elbow too is over it.
      x = clamp(handAt(side)[0] - shoulder[0], -out, out);
      z = Math.sign(z) * Math.sqrt(Math.max(0, out ** 2 - x ** 2));
    }
    const elbow: Vec = [shoulder[0] + x, elbowHigh, shoulder[2] + z];
    wristHigh ??= (top(elbow[0], elbow[2]) ?? elbowHigh) + hand.high;
    const rise = clamp(wristHigh - elbowHigh, -forearm * 0.9, forearm * 0.9);
    const wrist = add(add(elbow, scale(foreWay, Math.sqrt(forearm ** 2 - rise ** 2))), [0, rise, 0]);
    laid = withArm(frame, side, armThrough(free, subtract(elbow, shift), subtract(wrist, shift), hand.turn));
    shift = skin.shoulderShift(laid, side);
    const now = laid;
    const gap = (patches: readonly LimbPatch[]): number => clearance(patches.flatMap((patch) => skin.points(now, `${side}.${patch}`, small)), top);
    const armGap = gap(['elbow', 'forearm']) + sink;
    const handGap = gap(['hand.heel', 'knuckles']) + Math.min(HAND_OF_ARM_SINKS, sink);
    if (Number.isFinite(armGap)) elbowHigh -= armGap;
    if (Number.isFinite(handGap)) wristHigh -= handGap;
    if (Math.abs(armGap) < NEAR_ENOUGH && Math.abs(handGap) < NEAR_ENOUGH) break;
  }
  return { frame: laid, small };
}

/** Lays a hand flat, or closes it round what it grips, as far (`hold`, 0 to 1) as it has got there; the rest of the way it is where the pose has it. */
export function handLaid(skin: Skin, { top, handAt, slope = 0, round }: Support, { frame, small: loose }: Laid, { side, reach = [0, 0, 0], grips, fingers, swing }: HandContact, hold: number): Laid {
  const { body } = skin;
  const hand = layHand(skin, side, grips === true ? 'holding' : 'down', forSide(side, fingers));
  const turn = compose(aboutX(slope), hand.turn);
  const held = grips === true ? 1 - (1 - Math.min(1, hold / IN_PLACE)) ** 2 : hold;
  const closed = grips === true ? Math.max(0, hold - IN_PLACE) / (1 - IN_PLACE) : hold;
  const small = gripping(loose, side, hand.grip * closed);
  const free = frame.arms[side];
  let shift = skin.shoulderShift(frame, side);
  const reached = (): Vec => {
    const long = body.upperArm + body.forearm;
    const [x, y, z] = add(add(free.at.shoulder, shift), scale([reach[0] * outward(side), reach[1], reach[2]], long));
    return [x, top(x, z) ?? y, z];
  };
  const spot = handAt?.(side) ?? reached();
  const armOnTheWay = (wrist: Vec): Arm => {
    const place = add(mixVec(free.at.wrist, subtract(wrist, shift), held), [0, GOES_OVER * held * (1 - held ** 10), 0]);
    return elbowSwung(armTo(body, free, place, partWay(free.turn.hand, turn, held ** TURN_TRAILS)), side, swing, held);
  };
  let laid = frame;
  let wrist = subtract(spot, apply(aboutX(slope), toSpot(skin, hand)));
  for (let i = 0; i < 8; i += 1) {
    laid = withArm(frame, side, armOnTheWay(wrist));
    shift = skin.shoulderShift(laid, side);
    if (held < 1) continue;
    const now = laid;
    const gap = clearance(TOUCHES[round === true ? 'round' : 'flat'].flatMap((patch) => skin.points(now, `${side}.${patch}`, small)), top) + HAND_SINKS;
    // Beside a wall there is nothing below: there the hand is as its measure says, and only the shoulder has to settle.
    if (!Number.isFinite(gap)) continue;
    wrist = subtract(wrist, [0, gap, 0]);
    if (Math.abs(gap) < NEAR_ENOUGH) break;
  }
  if (round !== true || hold < 1) return { frame: laid, small };
  // Flat, its fingers would stand off what curves away under them.
  const draped = furthest(hand.grip, DRAPES, (grip) => clearance(skin.points(laid, `${side}.fingers`, gripping(loose, side, grip)), top) > -HAND_SINKS);
  return { frame: laid, small: gripping(loose, side, draped) };
}

/** Closes a hand round a bar, `slid` so far (cm) along it, as far (`hold`, 0 to 1) as it has got there: on the way it is open. */
export function handHeld(skin: Skin, { bar }: Support, { frame, small: loose }: Laid, { side, fingers, palm, swing }: HoldContact, hold: number, slid = 0): Laid {
  if (bar === undefined) throw new Error('There is no bar here to hold.');
  if (hold <= 0) return { frame, small: loose };
  const mirror = ([x, y, z]: Vec): Vec => [x * outward(side), y, z];
  const turn = handTurn(side, mirror(fingers), mirror(palm));
  const closed = closeHand(skin, side, turn, bar.radius);
  const wrist = subtract(add(bar.at(side), scale(bar.way, slid)), closed.bar);
  const free = frame.arms[side];
  const near = 1 - (1 - Math.min(1, hold / IN_PLACE)) ** 2;
  let shift = skin.shoulderShift(frame, side);
  let held = frame;
  for (let i = 0; i < 4; i += 1) {
    const arm = armTo(skin.body, free, mixVec(free.at.wrist, subtract(wrist, shift), near), partWay(free.turn.hand, turn, near ** TURN_TRAILS));
    held = withArm(frame, side, elbowSwung(arm, side, swing, near));
    shift = skin.shoulderShift(held, side);
  }
  return { frame: held, small: gripping(loose, side, closed.grip * (Math.max(0, hold - IN_PLACE) / (1 - IN_PLACE))) };
}
