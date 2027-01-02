/**
 * Settles a posed body on what holds it. A written pose cannot say how high the hips are above a mattress,
 * so each contact of the movement (`content/movements/movement.ts`) changes one thing until a patch of the
 * body's own surface meets what holds it. Pure: a moment settles the same way whatever was asked before.
 */

import type { AngleId, Contact, KeyPose, LegId, Patch, SupportId } from '../../content/movements/movement.ts';
import { RELAXED, type Small } from '../../source/core/motion/person.ts';
import { outward, type Frame, type Leg } from '../../source/core/motion/skeleton.ts';
import { NONE, aboutY, add, apply, axis, back, clamp, compose, degrees, length, mixVec, scale, subtract, type Vec } from '../../source/core/motion/space.ts';
import { SIDES, type Body, type Side } from '../../source/domain/figure.ts';
import { armLaid, handEased, handHeld, handLaid } from './arms.ts';
import { legBetween, legTo, withLeg, type Foothold } from './limbs.ts';
import type { Skin } from './patches.ts';
import { placeFigure, type Pose } from './pose.ts';
import { furthest, solve } from './solve.ts';
import { stoodOn, type Stood } from './stand.ts';
import { handDraws, type Worn } from './strap.ts';
import { clearance, gapFrom, over, supportOf, type Support, type Supports, type Surface } from './supports.ts';
import { walked } from './walk.ts';

/** A body, what is about it, and what of the one rests on the other. */
export interface Setting {
  readonly skin: Skin;
  readonly supports: Supports;
  readonly contacts: readonly Contact[];
  readonly strap?: Worn | undefined;
}

/** How far each hold has been taken up, 0 to 1, at a key pose or between two. */
export type Holds = Readonly<Required<Pick<KeyPose, 'hands' | 'seated' | 'legDown' | 'breath'>>>;
export const holdsOf = ({ hands = 1, seated = 1, legDown = 1, breath = 0 }: Partial<Holds>): Holds => ({ hands, seated, legDown, breath });

/** What stays where it was in the first key pose. */
export interface Anchors {
  readonly feet: Readonly<Partial<Record<Side, Foothold>>>;
  readonly spots: Readonly<Partial<Record<Patch, Vec>>>;
  /** How far ahead of whoever walks a foot lands. */
  readonly lands?: number;
  /** How long the strap is from the leg to each hand. */
  readonly straps?: Readonly<Partial<Record<Side, number>>>;
}

/** What is settled: a pose, with the hip joints' middle at `root`. The first key pose has no anchors: it sets them. */
export interface Unsettled {
  readonly pose: Pose;
  readonly root: Vec;
  readonly holds: Holds;
  readonly anchors?: Anchors;
  /** How far (0 to 1) through the movement this is, for whoever walks: the ground goes on steadily. */
  readonly gone?: number;
  /** Where the feet of whoever steps are. */
  readonly stood?: Stood | undefined;
  /** A key pose's knee may be corrected; between key poses, that would show. */
  readonly isKey?: boolean;
}

/** A body on its way to rest. */
interface Now {
  readonly pose: Pose;
  readonly root: Vec;
  readonly small: Small;
  readonly anchors: Anchors;
}
export interface Settled extends Now {
  readonly frame: Frame;
}

/** A knee that lies down may bend this many degrees more than its pose says, so that the calf does not sink. */
const KNEE_GIVES = 3;

type Laid = { readonly on: SupportId | LegId; readonly by: readonly Patch[]; readonly sink: number };
type Drop = Extract<Contact, { do: 'drop' }>;
const isDrop = (contact: Contact): contact is Drop => contact.do === 'drop';

const mean = (points: readonly Vec[]): Vec => scale(points.reduce(add, NONE), 1 / Math.max(1, points.length));
const frameOf = (skin: Skin, { pose, root }: Now): Frame => placeFigure(skin.body, pose, root);
const withAngle = (now: Now, angle: AngleId, value: number): Now => ({ ...now, pose: { ...now.pose, [angle]: value } });
const lowered = (now: Now, by: number): Now => (Number.isFinite(by) ? { ...now, root: subtract(now.root, [0, by, 0]) } : now);

/** The upward side of a leg that lies under the other. */
const legUnder = (skin: Skin, frame: Frame, leg: LegId, small: Small): Surface => {
  const side = leg === 'left leg' ? 'left' : 'right';
  return over((['thigh.inner', 'shank.inner', 'foot.inner'] as const).flatMap((patch) => skin.points(frame, `${side}.${patch}`, small)));
};

/** A hand rests on its own thigh between these places, from the hip (0) to the knee (1), as far along as an arm this straight (1, all the way) reaches: it slides down as the body leans. */
const ON_THIGH = [0.3, 0.88] as const;
const AT_EASE = 0.95;
/** The top of a thigh, for the hand on its side to lie on. */
function thighOf(skin: Skin, { frame, small }: Settled, side: Side): Support {
  const { hip, knee } = frame.legs[side].at;
  const steep = (hip[1] - knee[1]) / (knee[2] - hip[2]);
  /** The flesh is this far above the line of the bone, at its highest. */
  const flesh = Math.max(...skin.points(frame, `${side}.thigh.front`, small).map(([, y, z]) => y - hip[1] + (z - hip[2]) * steep));
  const spotAt = (along: number): Vec => add(mixVec(hip, knee, along), [0, flesh, 0]);
  const shoulder = add(frame.arms[side].at.shoulder, skin.shoulderShift(frame, side));
  const spot = spotAt(furthest(...ON_THIGH, (along) => length(subtract(spotAt(along), shoulder)) < (skin.body.upperArm + skin.body.forearm) * AT_EASE));
  return { top: skin.lap(frame, side, small, spot), handAt: () => spot, slope: degrees(Math.atan(steep)), round: true };
}

/** Where a hand lies on the front of someone lying on the back: this far (cm) out to its own side, and above the waist or below the neck. */
const ON_FRONT = { 'own belly': { out: 2, above: 2 }, 'own chest': { out: 2, below: 17 } } as const;
function frontOf(skin: Skin, { frame, small }: Settled, side: Side, on: keyof typeof ON_FRONT): Support {
  const { at, turn } = frame.trunk;
  const spot = on === 'own belly' ? add(at.waist, apply(turn.waist, [ON_FRONT[on].out * outward(side), ON_FRONT[on].above, 0])) : add(at.neck, apply(turn.chest, [ON_FRONT[on].out * outward(side), -ON_FRONT[on].below, 0]));
  const top = skin.lap(frame, 'front', small, [spot[0], spot[1] + skin.body.chest * 0.6, spot[2]]);
  const lies: Vec = [spot[0], top(spot[0], spot[2]) ?? spot[1], spot[2]];
  return { top, handAt: () => lies, round: true };
}

/** How far these parts are above where they should lie. */
function gapOf({ skin, supports }: Setting, now: Now, { on, by, sink }: Laid): number {
  const frame = frameOf(skin, now);
  const top = on === 'left leg' || on === 'right leg' ? legUnder(skin, frame, on, now.small) : supportOf(supports, on).top;
  return clearance(by.flatMap((patch) => skin.points(frame, patch, now.small)), top) + sink;
}
const dropped = (setting: Setting, now: Now, drop: Drop): Now => lowered(now, gapOf(setting, now, drop));

function turned(setting: Setting, now: Now, contact: Extract<Contact, { do: 'turn' }>): Now {
  // When the trunk turns, what was let down has to be let down again.
  const drop = /^(?:pelvis|spine)/u.test(contact.angle) ? setting.contacts.find(isDrop) : undefined;
  const at = (angle: number): Now => {
    const made = withAngle(now, contact.angle, angle);
    return drop === undefined ? made : dropped(setting, made, drop);
  };
  const gap = (angle: number): number => gapOf(setting, at(angle), contact);
  const written = now.pose[contact.angle];
  return at(contact.until === 'touches' || gap(written) < 0 ? solve(gap, written) : written);
}

function legLaid(setting: Setting, start: Now, { side, on, sink, most, keepsKnee }: Extract<Contact, { do: 'leg' }>, legDown: number, isKey: boolean): Now {
  const [hip, knee] = [`${side}.hip.flex`, `${side}.knee.flex`] as const;
  const heel = (now: Now, angle: number): number => gapOf(setting, withAngle(now, hip, angle), { on, by: [`${side}.heel`], sink });
  const laid = (now: Now): Now => withAngle(now, hip, solve((angle) => heel(now, angle), now.pose[hip]));
  if (legDown < 1) return heel(start, start.pose[hip]) < 0 ? laid(start) : start;
  let now = laid(start);
  if (!isKey || keepsKnee === true) return now;
  const calf = (angle: number): number => {
    now = laid(withAngle(now, knee, angle));
    return gapOf(setting, now, { on, by: [`${side}.calf`], sink: most });
  };
  const written = start.pose[knee];
  if (calf(written) >= 0) return now;
  const bent = Math.min(written + KNEE_GIVES, solve(calf, written, KNEE_GIVES));
  return laid(withAngle(now, knee, bent));
}

/** How high (cm) a foot that takes a small step goes over the floor. */
const STEPS_OVER = 4;
/** How near one ankle may come to the other with the feet side by side, in lengths of the foot. */
const SIDE_BY_SIDE = 0.4;
const otherSide = (side: Side): Side => (side === 'left' ? 'right' : 'left');

/** A foot flat on the ground where it is, pointing as it does. */
function footholdOf({ ankleHeight }: Body, { at: { ankle }, turn }: Leg, ground: number): Foothold {
  const ahead = axis(turn.foot, 2);
  return { ankle: [ankle[0], ground + ankleHeight, ankle[2]], foot: aboutY(degrees(Math.atan2(ahead[0], ahead[2]))) };
}

/** The contacts that move the whole body or turn a joint; those of the feet and hands come after. */
function bodyRested(setting: Setting, now: Now, contact: Contact, { seated, legDown }: Holds, isKey: boolean): Now {
  const { skin } = setting;
  switch (contact.do) {
    case 'drop':
      return dropped(setting, now, contact);
    case 'sit': {
      const gap = gapOf(setting, now, contact);
      const room = Math.max(0, gapOf(setting, now, { on: contact.on, by: contact.also, sink: contact.most }));
      return lowered(now, gap < 0 ? gap : Math.min(gap, room) * seated);
    }
    case 'turn':
      return turned(setting, now, contact);
    case 'leg':
      return legLaid(setting, now, contact, legDown, isKey);
    case 'stay': {
      const at = mean(skin.points(frameOf(skin, now), contact.by, now.small));
      const was = now.anchors.spots[contact.by] ?? at;
      const spots = { ...now.anchors.spots, [contact.by]: was };
      return { ...now, root: add(now.root, [was[0] - at[0], 0, was[2] - at[2]]), anchors: { ...now.anchors, spots } };
    }
    case 'feet': {
      const { legs } = frameOf(skin, now);
      const hold = (side: Side): Foothold => now.anchors.feet[side] ?? footholdOf(skin.body, legs[side], 0);
      const feet = { left: hold('left'), right: hold('right') };
      const moved = mean((contact.of === undefined ? SIDES : [contact.of]).map((side) => subtract(feet[side].ankle, legs[side].at.ankle)));
      return { ...now, root: add(now.root, moved), anchors: { ...now.anchors, feet } };
    }
    case 'lean': {
      const points = contact.by.flatMap((patch) => skin.points(frameOf(skin, now), patch, now.small));
      return { ...now, root: subtract(now.root, [0, 0, gapFrom(supportOf(setting.supports, contact.on), points) + contact.sink]) };
    }
    case 'toes': {
      const ahead = axis(frameOf(skin, now).legs[contact.side].turn.foot, 2);
      const lifted = clamp(degrees(Math.asin(clamp(-ahead[1], -1, 1))), 0, 60);
      return { ...now, small: { ...now.small, toes: { ...now.small.toes, [contact.side]: lifted } } };
    }
    case 'plant':
    case 'cross':
    case 'walk':
    case 'stand':
    case 'arm':
    case 'hand':
    case 'hold':
    case 'draw':
      break;
  }
  return now;
}

function planted({ skin, supports }: Setting, now: Settled, { side, on, lifts, goes }: Extract<Contact, { do: 'plant' }>, legDown: number): Settled {
  const leg = now.frame.legs[side];
  const { ankle } = leg.at;
  const ground = supportOf(supports, on).top(ankle[0], ankle[2]) ?? 0;
  const { ankleHeight, foot } = skin.body;
  const nearest = now.frame.legs[otherSide(side)].at.ankle[0] + outward(side) * foot * SIDE_BY_SIDE;
  const stepped = (): Foothold => {
    const at = footholdOf(skin.body, leg, ground);
    const x = goes === 'beside' ? outward(side) * Math.max(outward(side) * ankle[0], outward(side) * nearest) : ankle[0];
    return { ...at, ankle: [x, ground + ankleHeight + (1 - legDown) * STEPS_OVER, ankle[2]] };
  };
  const hold = goes === undefined ? (now.anchors.feet[side] ?? footholdOf(skin.body, leg, ground)) : stepped();
  const down = legTo(skin.body, leg, side, hold);
  return { ...now, frame: withLeg(now.frame, side, lifts === true ? legBetween(skin.body, side, leg, down, legDown) : down), anchors: { ...now.anchors, feet: { ...now.anchors.feet, [side]: hold } } };
}

/** Crossed at the ankles, the one in front is this far from the other, in lengths of the foot: a little to its own side, up and in front along the other's shin. */
const CROSSED: Vec = [0.08, 0.44, 0.52];
function crossed({ skin: { body } }: Setting, now: Settled, side: Side): Settled {
  const leg = now.frame.legs[side];
  const under = now.frame.legs[otherSide(side)];
  const ankle = add(under.at.ankle, apply(under.turn.shank, scale([CROSSED[0] * outward(side), CROSSED[1], CROSSED[2]], body.foot)));
  const closed = legTo(body, leg, side, { ankle, foot: leg.turn.foot });
  // The foot hangs from its own shin as the pose has it.
  const foot = compose(closed.turn.shank, compose(back(leg.turn.shank), leg.turn.foot));
  return { ...now, frame: withLeg(now.frame, side, { ...closed, turn: { ...closed.turn, foot } }) };
}

/** What a hand is laid on: a thing, or the person's own body. */
function holdOf({ skin, supports }: Setting, settled: Settled, { side, on }: Extract<Contact, { do: 'hand' }>): Support {
  if (on === 'own thigh') return thighOf(skin, settled, side);
  return on === 'own belly' || on === 'own chest' ? frontOf(skin, settled, side, on) : supportOf(supports, on);
}

export function settle(setting: Setting, { pose, root, holds, anchors = { feet: {}, spots: {} }, gone = 0, stood, isKey = true }: Unsettled): Settled {
  const { skin, supports, contacts, strap } = setting;
  const rested = contacts.reduce((now, contact) => bodyRested(setting, now, contact, holds, isKey), { pose, root, small: holds.breath === 0 ? RELAXED : { ...RELAXED, breath: holds.breath }, anchors });
  let settled: Settled = { ...rested, frame: frameOf(skin, rested) };
  for (const contact of contacts) {
    if (contact.do === 'walk') {
      const { frame, small, lands } = walked(skin, settled, contact, gone, anchors.lands);
      settled = { ...settled, frame, small, anchors: { ...settled.anchors, lands } };
    }
    if (contact.do === 'stand' && stood !== undefined) settled = { ...settled, ...stoodOn(skin, settled.pose, settled.small, stood) };
    if (contact.do === 'plant') settled = planted(setting, settled, contact, holds.legDown);
    if (contact.do === 'cross') settled = crossed(setting, settled, contact.side);
    if (contact.do === 'arm') settled = { ...settled, ...armLaid(skin, supportOf(supports, contact.on), settled, contact) };
    if (contact.do === 'hand' && holds.hands > 0) settled = { ...settled, ...handLaid(skin, holdOf(setting, settled, contact), settled, contact, holds.hands, supports.bed) };
    if (contact.do === 'hold') settled = { ...settled, ...handHeld(skin, supportOf(supports, contact.on), settled, contact, holds.hands, stood?.slid) };
    if (contact.do === 'draw' && strap !== undefined) {
      const { frame, small, long } = handDraws(skin, strap, settled, contact, anchors.straps?.[contact.side], supports.bed);
      settled = { ...settled, frame, small, anchors: { ...settled.anchors, straps: { ...settled.anchors.straps, [contact.side]: long } } };
    }
  }
  return settled;
}

/** A hand that may point another way than it is written: one that grips an end goes as that end does. */
const isHand = (contact: Contact): contact is Extract<Contact, { do: 'hand' | 'hold' }> => contact.do === 'hold' || (contact.do === 'hand' && contact.grips !== true);

/** Every hand that lies on something or holds it turned the way that is easiest on its arm, in all these moments together. */
export function handsEased(setting: Setting, moments: readonly Unsettled[]): Setting {
  if (moments.length === 0 || !setting.contacts.some(isHand)) return setting;
  const free = { ...setting, contacts: setting.contacts.filter((contact) => !isHand(contact)) };
  const bodies = moments.map((moment) => ({ settled: settle(free, moment), slid: moment.stood?.slid ?? 0 }));
  const contacts = setting.contacts.map((contact) =>
    isHand(contact) ? handEased(setting.skin, contact, bodies.map(({ settled, slid }) => ({ support: contact.do === 'hand' ? holdOf(setting, settled, contact) : supportOf(setting.supports, contact.on), frame: settled.frame, slid })), setting.supports.bed) : contact,
  );
  return { ...setting, contacts };
}
