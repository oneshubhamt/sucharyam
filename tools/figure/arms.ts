/** The contacts of an arm: laid down whole, or its hand laid flat with the elbow in the air. */

import type { Contact, LimbPatch } from '../../content/movements/movement.ts';
import type { Small } from '../../source/core/motion/person.ts';
import { outward, type Arm, type Frame } from '../../source/core/motion/skeleton.ts';
import { aboutX, aboutY, aboutZ, add, apply, clamp, compose, length, mixVec, scale, subtract, unit, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { HAND_SINKS, closeHand, layHand, toSpot } from './flat-hand.ts';
import { easiest, easyArm, strainOf } from './ease.ts';
import { armOnTheWay, armThrough, armTo, handTurn, withArm } from './limbs.ts';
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
/** On the way, an arm makes for where it will be as if that were never further than this (of its own length): one that is wholly straight jerks as it bends. */
const WITHIN = 0.97;
/** The furthest that fingers bend (as `Small.grip`) to lie on something round. */
const DRAPES = 0.3;
/** How deep (cm) a soft thumb then goes at most. */
const THUMB_SINKS = 0.5;
/** What of a hand meets what it lies on first: on something round, any of it may. */
const TOUCHES = { flat: ['hand.heel', 'knuckles'], round: ['hand.heel', 'knuckles', 'palm', 'thumb'] } as const satisfies Readonly<Record<string, readonly LimbPatch[]>>;

/** That place, or as near it as this arm comes with a soft elbow. */
function withinReach({ upperArm, forearm }: Skin['body'], { at: { shoulder } }: Arm, wrist: Vec): Vec {
  const way = subtract(wrist, shoulder);
  return add(shoulder, scale(way, Math.min(1, (WITHIN * (upperArm + forearm)) / length(way))));
}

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

/** Where a hand is that holds something, or lies on it: how it is turned, where its wrist is, and how far its fingers close. */
interface Placed {
  readonly turn: Turn;
  readonly wrist: Vec;
  readonly grip: number;
}

function layingAt(skin: Skin, { top, handAt, slope = 0 }: Support, frame: Frame, { side, reach = [0, 0, 0], grips, fingers }: HandContact): Placed {
  const hand = layHand(skin, side, grips === true ? 'holding' : 'down', forSide(side, fingers));
  const reached = (): Vec => {
    const long = skin.body.upperArm + skin.body.forearm;
    const [x, y, z] = add(add(frame.arms[side].at.shoulder, skin.shoulderShift(frame, side)), scale([reach[0] * outward(side), reach[1], reach[2]], long));
    return [x, top(x, z) ?? y, z];
  };
  const wrist = subtract(handAt?.(side) ?? reached(), apply(aboutX(slope), toSpot(skin, hand)));
  return { turn: compose(aboutX(slope), hand.turn), wrist, grip: hand.grip };
}

function holdingAt(skin: Skin, { bar }: Support, { side, fingers, palm }: HoldContact, slid: number): Placed {
  if (bar === undefined) throw new Error('There is no bar here to hold.');
  const mirror = ([x, y, z]: Vec): Vec => [x * outward(side), y, z];
  const turn = handTurn(side, mirror(fingers), mirror(palm));
  const closed = closeHand(skin, side, turn, bar.radius);
  return { turn, wrist: subtract(add(bar.at(side), scale(bar.way, slid)), closed.bar), grip: closed.grip };
}

/** How far (degrees) a hand is turned from the way it is written, at most, to be easier on the arm; and how far is as much as a strain. */
const TURNS = 45;
/** The same hand, pointing the way that is easiest all through: where it lies or holds, a hand does not turn. */
export function handEased(skin: Skin, contact: HandContact | HoldContact, moments: readonly { readonly support: Support; readonly frame: Frame; readonly slid: number }[], bed?: Support): Contact {
  const turnedBy = (angle: number): HandContact | HoldContact =>
    contact.do === 'hand' ? { ...contact, fingers: apply(aboutY(angle), contact.fingers) } : { ...contact, fingers: apply(aboutZ(angle), contact.fingers), palm: apply(aboutZ(angle), contact.palm) };
  const { side } = contact;
  const strain = (angle: number): number => {
    const now = turnedBy(angle);
    return moments.reduce((sum, { support, frame, slid }) => {
      const { turn, wrist } = now.do === 'hand' ? layingAt(skin, support, frame, now) : holdingAt(skin, support, now, slid);
      return sum + strainOf(frame, side, easyArm(frame, side, armTo(skin.body, frame.arms[side], subtract(wrist, skin.shoulderShift(frame, side)), turn), { bed }));
    }, moments.length * (angle / TURNS) ** 2);
  };
  return turnedBy(easiest(strain, -TURNS, TURNS));
}

/** An arm so far (0 to 1) on the `way` to its hand's place. */
function reaching({ body }: Skin, frame: Frame, side: Side, turn: Turn, wrist: Vec, held: number, way: (wrist: Vec) => Vec, bed?: Support): Arm {
  const free = frame.arms[side];
  const there = (place: Vec): Arm => easyArm(frame, side, armTo(body, free, place, turn), { bed });
  return held < 1 ? armOnTheWay(frame, side, free, there(withinReach(body, free, wrist)), way(wrist), { elbow: held, hand: held ** TURN_TRAILS }) : there(wrist);
}

/** Lays a hand flat, or closes it round what it grips, as far (`hold`, 0 to 1) as it has got there; the rest of the way it is where the pose has it. */
export function handLaid(skin: Skin, support: Support, { frame, small: loose }: Laid, contact: HandContact, hold: number, bed?: Support): Laid {
  const { side, grips } = contact;
  const { top, round } = support;
  const placed = layingAt(skin, support, frame, contact);
  const { turn, grip } = placed;
  const held = grips === true ? 1 - (1 - Math.min(1, hold / IN_PLACE)) ** 2 : hold;
  const closed = grips === true ? Math.max(0, hold - IN_PLACE) / (1 - IN_PLACE) : hold;
  const small = gripping(loose, side, grip * closed);
  const free = frame.arms[side];
  const way = (wrist: Vec): Vec => add(mixVec(free.at.wrist, wrist, held), [0, GOES_OVER * held * (1 - held ** 10), 0]);
  let shift = skin.shoulderShift(frame, side);
  let laid = frame;
  let { wrist } = placed;
  for (let i = 0; i < 8; i += 1) {
    laid = withArm(frame, side, reaching(skin, frame, side, turn, subtract(wrist, shift), held, way, bed));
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
  const clear = (patch: LimbPatch, closer: number): number => clearance(skin.points(laid, `${side}.${patch}`, gripping(loose, side, closer)), top);
  const draped = furthest(grip, DRAPES, (closer) => clear('fingers', closer) > -HAND_SINKS && clear('thumb', closer) > -THUMB_SINKS);
  return { frame: laid, small: gripping(loose, side, draped) };
}

/** Closes a hand round a bar, `slid` so far (cm) along it, as far (`hold`, 0 to 1) as it has got there: on the way it is open. */
export function handHeld(skin: Skin, support: Support, { frame, small: loose }: Laid, contact: HoldContact, hold: number, slid = 0): Laid {
  if (hold <= 0) return { frame, small: loose };
  const { side } = contact;
  const { turn, wrist, grip } = holdingAt(skin, support, contact, slid);
  const free = frame.arms[side];
  const near = 1 - (1 - Math.min(1, hold / IN_PLACE)) ** 2;
  let shift = skin.shoulderShift(frame, side);
  let held = frame;
  for (let i = 0; i < 4; i += 1) {
    held = withArm(frame, side, reaching(skin, frame, side, turn, subtract(wrist, shift), near, (place) => mixVec(free.at.wrist, place, near)));
    shift = skin.shoulderShift(held, side);
  }
  return { frame: held, small: gripping(loose, side, grip * (Math.max(0, hold - IN_PLACE) / (1 - IN_PLACE))) };
}
