/** The contacts of an arm: laid down whole, or its hand laid flat with the elbow in the air. */

import type { Contact, LimbPatch } from '../../content/movements/movement.ts';
import type { Small } from '../../source/core/motion/person.ts';
import { outward, type Arm, type Frame } from '../../source/core/motion/skeleton.ts';
import { aboutX, add, apply, axis, clamp, compose, mixVec, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { flatHand } from './flat-hand.ts';
import { armThrough, armTo, elbowSwung, partWay, withArm } from './limbs.ts';
import type { Skin } from './patches.ts';
import { clearance, type Support } from './supports.ts';

type ArmContact = Extract<Contact, { do: 'arm' }>;
type HandContact = Extract<Contact, { do: 'hand' }>;
interface Laid {
  readonly frame: Frame;
  readonly small: Small;
}

/** Near enough (cm) to stop at: moving one end of the arm moves the shoulder, and so the other end. */
const NEAR_ENOUGH = 0.03;
/** How deep a whole arm's hand goes at most, and how deep a hand laid by itself does, in centimetres. */
const HAND_OF_ARM_SINKS = 0.3;
const HAND_SINKS = 0.15;
/** The middle of the palm, along the hand from the wrist. */
const PALM = 0.45;
/** Between holding and hanging free, a hand is lifted clear of the edge of what it held: about 9 cm at most, its turn trailing behind its place. */
const GOES_OVER = 12;
const TURN_TRAILS = 2.2;

/** A way written for the left hand, seen from above. */
const forSide = (side: Side, way: Vec): Vec => unit([way[0] * outward(side), 0, way[2]]);
const gripping = (small: Small, side: Side, grip: number): Small => ({ ...small, grip: { ...small.grip, [side]: grip } });

/** Lays a whole arm down: the elbow meets the surface, then the hand, flat. */
export function armLaid(skin: Skin, { top, handAt }: Support, { frame, small: loose }: Laid, { side, upper, fore, palm, sink }: ArmContact): Laid {
  const { upperArm, forearm } = skin.body;
  const [upperWay, foreWay] = [forSide(side, upper), forSide(side, fore)];
  const hand = flatHand(skin, side, palm, foreWay);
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

/** Lays a hand flat, as far (`held`, 0 to 1) as it is on what it holds; the rest of the way it is where the pose has it. */
export function handLaid(skin: Skin, { top, handAt, slope = 0 }: Support, { frame, small: loose }: Laid, { side, reach = [0, 0, 0], fingers, swing }: HandContact, held: number): Laid {
  const { body } = skin;
  const flat = flatHand(skin, side, 'down', forSide(side, fingers));
  const turn = compose(aboutX(slope), flat.turn);
  const small = gripping(loose, side, flat.grip * held);
  const free = frame.arms[side];
  let shift = skin.shoulderShift(frame, side);
  const reached = (): Vec => {
    const long = body.upperArm + body.forearm;
    const [x, y, z] = add(add(free.at.shoulder, shift), scale([reach[0] * outward(side), reach[1], reach[2]], long));
    return [x, top(x, z) ?? y, z];
  };
  const spot = handAt?.(side) ?? reached();
  /** The wrist, from the spot under the middle of the palm. */
  const [x, , z] = scale(axis(flat.turn, 1), body.hand * PALM);
  const toWrist = apply(aboutX(slope), [x, flat.high - HAND_SINKS, z]);
  const armOnTheWay = (wrist: Vec): Arm => {
    const place = add(mixVec(free.at.wrist, subtract(wrist, shift), held), [0, GOES_OVER * held * (1 - held ** 10), 0]);
    return elbowSwung(armTo(body, free, place, partWay(free.turn.hand, turn, held ** TURN_TRAILS)), side, swing, held);
  };
  let laid = frame;
  let wrist = add(spot, toWrist);
  for (let i = 0; i < 3; i += 1) {
    laid = withArm(frame, side, armOnTheWay(wrist));
    shift = skin.shoulderShift(laid, side);
    if (held < 1) continue;
    const now = laid;
    const gap = clearance((['hand.heel', 'knuckles'] as const).flatMap((patch) => skin.points(now, `${side}.${patch}`, small)), top) + HAND_SINKS;
    if (!Number.isFinite(gap)) break;
    wrist = subtract(wrist, [0, gap, 0]);
    if (Math.abs(gap) < NEAR_ENOUGH) break;
  }
  return { frame: laid, small };
}
