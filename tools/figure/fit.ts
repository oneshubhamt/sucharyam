/** Furniture fitted to the person who uses it: every size and place comes from where their own surface is. */

import type { Contact, Furniture, Patch } from '../../content/movements/movement.ts';
import { RELAXED, posePerson, type Person } from '../../source/core/motion/person.ts';
import { outward, type Frame } from '../../source/core/motion/skeleton.ts';
import { NONE, add, clamp, mixVec, radians, type Vec } from '../../source/core/motion/space.ts';
import type { Shades } from '../../source/domain/figure-showing.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { ARMS, armsShare, bodyPoints } from './body-points.ts';
import { PALM, heldEnd, type HeldEnd } from './flat-hand.ts';
import { ARM_REST, BACK_LEANS, GRIP_SLOPES, HELD_REST, RAIL_THICK, bed, chair, cloth, counter, cushion, frontLegAt, handRail, pillow, step, table, TABLE_LEG, towel, wall, type ChairSize, type Piece } from './furniture.ts';
import { skinOf } from './patches.ts';
import { placeFigure } from './pose.ts';
import { holdsOf, settle, type Setting, type Settled } from './settle.ts';
import { clearance, level, type Support, type Supports } from './supports.ts';
import type { WholeKey } from './timeline.ts';
import { strideOf } from './walk.ts';
import { widthsAt } from './widths.ts';

export interface Fitted {
  readonly supports: Supports;
  readonly pieces: readonly Piece[];
  /** How far (cm) a path underfoot goes back each time the movement repeats. */
  readonly goesBack?: number;
  /** The floor is tiled. */
  readonly tiled?: true;
  /** Goes along under a part of the body, or so far `ahead` of it. */
  readonly carried?: { readonly piece: Piece; readonly under: Patch; readonly ahead?: number };
  readonly shades: Shades;
  /** About where the hips are as the movement starts, before the body is settled. */
  readonly start: Vec;
  /** Where a band is tied: round this, from its near side on the figure's left, behind it, to its near side on the right. */
  readonly tied?: readonly Vec[];
  /** What the picture has to hold besides the body. */
  readonly seen?: readonly Vec[];
}

/** What is fitted to: a person, and the movement as it is written, with every angle of its key poses. */
export interface Fitting {
  readonly person: Person;
  readonly contacts: readonly Contact[];
  readonly keys: readonly WholeKey[];
}

const without = (contacts: readonly Contact[], ...left: readonly string[]): readonly Contact[] => contacts.filter((contact) => !left.includes(contact.do) && !('on' in contact && left.includes(contact.on)));

function firstOf([first]: readonly WholeKey[]): WholeKey {
  if (first === undefined) throw new Error('A movement needs key poses.');
  return first;
}

/** How high beds are, in centimetres. */
const BED = 42;

function fitBed({ person, contacts, keys }: Fitting, { lying, towelUnder, clothUnder, wide: roomy }: Extract<Furniture, { is: 'bed' }>): Fitted {
  const skin = skinOf(person);
  const first = firstOf(keys);
  const sideways = lying === 'on the right side';
  const onFront = lying === 'on the front';
  const start: Vec = [0, BED + 10, 0];
  const settled = (supports: Supports, held: readonly Contact[]): Settled => settle({ skin, supports, contacts: held }, { pose: first.pose, root: start, holds: holdsOf({}) });

  // The pillow is as thick as the head is high once the back lies down, and a little more, for the head to sink in.
  const flat = settled({ bed: { top: level(BED) } }, without(contacts, 'pillow', 'towel', 'arm', 'hand'));
  const [x, y, z] = skin.points(flat.frame, sideways || onFront ? 'head.right' : 'head.back', RELAXED).reduce((lowest, point) => (point[1] < lowest[1] ? point : lowest));
  const head = Math.max(BED + (onFront ? 3.5 : 5), y + 2.6);
  const half = (head - BED + 1.2) / 2;
  const supports: Supports = { bed: { top: level(BED) }, pillow: { top: level(head) } };

  const [long, wide] = [person.body.height + 54, roomy === true ? 120 : 92];
  // For whoever lies on the front, it ends a little above the ankles.
  const end = Math.min(...SIDES.map((side) => flat.frame.legs[side].at.ankle[2])) - ENDS_ABOVE_ANKLES;
  const middle: Vec = sideways ? [12 - person.body.height * 0.04, BED, roomy === true ? -10 : 2] : [0, BED, onFront ? end - long / 2 : 14 + person.body.height * 0.02];
  const pieces = [
    ...bed(middle, long, wide, sideways),
    ...(sideways ? pillow([x - 2, BED + half - 0.6, z - 5], [19, half, 21], [x, z, 1.6, 13]) : pillow([0, BED + half - 0.6, z - 1], [31, half, 20], [0, z, 1.6, 12])),
  ];
  const shades: Shades = {
    sticks: [],
    pad: { middle: [middle[0], middle[2]], half: sideways ? [long / 2, wide / 2] : [wide / 2, long / 2], height: BED - 14, blur: 16 },
  };
  const fitted = { supports, pieces, shades, start, ...(clothUnder && { carried: { piece: cloth([0, BED + 0.2, 0], 24, 26), under: `${clothUnder}.heel` as const, ahead: 5 } }) };
  if (towelUnder === undefined) return fitted;

  const under = towelUnder.endsWith('heel') ? 'heel' : towelUnder.endsWith('thigh') ? 'thigh' : 'knee';
  const side = towelUnder.startsWith('left') ? 'left' : 'right';
  const about = placeFigure(person.body, first.pose, start).legs[side].at[under === 'heel' ? 'ankle' : 'knee'][2];
  const lain = (support: Support): Settled => settled({ ...supports, towel: support }, without(contacts, 'arm', 'hand'));
  const rolled = under === 'thigh' ? thighTowel(flat.frame.legs[side].at) : under === 'heel' ? heelTowel(about, ({ frame, small }) => skin.points(frame, `${side}.heel`, small), lain) : kneeTowel(side, about, lain);
  return { ...fitted, supports: { ...supports, towel: rolled.support }, pieces: [...pieces, ...rolled.pieces] };
}

/** How far (cm) above the ankles a bed ends that the feet are over the end of. */
const ENDS_ABOVE_ANKLES = 7;
/** A hand towel rolled small, and how far down the thigh it is: just above the kneecap. */
const THIGH_TOWEL = { radius: 3, half: 13, along: 0.84 } as const;
const thighTowel = ({ hip, knee }: { readonly hip: Vec; readonly knee: Vec }): Rolled => {
  const [x, , z] = mixVec(hip, knee, THIGH_TOWEL.along);
  return rolledUp(x, z, THIGH_TOWEL.radius, THIGH_TOWEL.half);
};

/** A rolled towel, across the bed or under one leg alone, with its middle there. */
const rolledAt = (middle: number, radius: number): Support => ({
  top: (_, z) => (Math.abs(z - middle) > radius ? null : BED + radius + Math.sqrt(radius ** 2 - (z - middle) ** 2) - 0.4),
});
interface Rolled {
  readonly support: Support;
  readonly pieces: readonly Piece[];
}
const rolledUp = (x: number, z: number, radius: number, half: number): Rolled => ({ support: rolledAt(z, radius), pieces: towel([x, BED + radius - 0.4, z], half, radius) });

/** Under a knee a towel is rolled as thick as it takes for that knee to start bent about so many degrees, within reason. */
const TOWEL_BENDS = 38;
const TOWEL_RADIUS = [4.5, 8] as const;
function kneeTowel(side: Side, about: number, lain: (towel: Support) => Settled): Rolled {
  let [x, z, radius] = [0, about, 6];
  for (let i = 0; i < 9; i += 1) {
    const { frame, pose } = lain(rolledAt(z, radius));
    const { knee } = frame.legs[side].at;
    [x, z] = [knee[0], knee[2] - 1];
    radius = clamp(radius + (TOWEL_BENDS - pose[`${side}.knee.flex`]) * 0.09, ...TOWEL_RADIUS);
  }
  return rolledUp(x + outward(side) * 2, z, radius, 20);
}

/** Under a heel it is a hand towel rolled firmly, thick enough to keep the calf and the knee off the bed. */
const HEEL_TOWEL = { radius: 5, half: 12 } as const;
function heelTowel(about: number, heelOf: (lain: Settled) => readonly Vec[], lain: (towel: Support) => Settled): Rolled {
  const { radius, half } = HEEL_TOWEL;
  let [x, z] = [0, about];
  for (let i = 0; i < 6; i += 1) {
    const heel = heelOf(lain(rolledAt(z, radius)));
    const lowest = heel.reduce((low, point) => (point[1] < low[1] ? point : low));
    [x, z] = [lowest[0], lowest[2]];
  }
  return rolledUp(x, z, radius, half);
}

const FLOOR: Support = { top: level(0) };

/** Arm rests, as they hold and as they are made. */
interface Rests {
  readonly support: Support;
  readonly size: Pick<ChairSize, 'rest' | 'restOut' | 'restHigh' | 'restFront' | 'grip'>;
}
type Over = Pick<ChairSize, 'rest' | 'restOut' | 'restHigh'>;
const overRest = (x: number, y: number, z: number) => (side: Side): Vec => [outward(side) * x, y, z];

/** Level all the way, as far forward as the fingertips. */
const levelRests = (over: Over, restFront: number): Rests => ({ support: { top: level(over.restHigh), handAt: overRest(over.restOut, over.restHigh, restFront) }, size: { ...over, restFront } });

/**
 * To push up from: they reach forward of the seat, as on many armchairs, and curve down at the end, where the
 * palms go, so that the wrists need not fold back as the body comes over them. They end where the fingers of
 * the hand (so long) closes round them, and their inner sides are against the thumbs.
 */
function gripRests(over: Over, held: HeldEnd, hand: number, palmAt: number): Rests {
  const { rest, restOut, restHigh: palmHigh } = over;
  const slope = radians(GRIP_SLOPES);
  // The heel of the hand is at the top of the slope.
  const along = hand * PALM - 1;
  const restHigh = palmHigh + along * Math.sin(slope);
  const restFront = palmAt - along * Math.cos(slope);
  const grip = along + held.front;
  const end = restFront + grip * Math.cos(slope);
  const top = (_: number, z: number): number | null => (z > end ? null : restHigh - Math.max(0, z - restFront) * Math.tan(slope));
  return { support: { top, handAt: overRest(restOut - rest.half - held.inner, palmHigh, palmAt), slope: GRIP_SLOPES }, size: { ...over, restHigh, restFront, grip } };
}

/** How far (cm) behind the knee a seat ends that a foot slides back under, so that its front legs are clear of the heel. */
const UNDER_KNEE = 9;
/** How far (cm) the back of a thigh that slopes down over the front edge of a seat is pressed in by it. */
const THIGH_GIVES = 4;
/** Where the palms go on arm rests that lift the body: this far (cm) behind the knees, and below an elbow that hangs. */
const BESIDE_THIGHS = { behind: 28, below: 15 } as const;
function fitChair({ person, contacts, keys }: Fitting, { raised, short, edge, clothUnder }: Extract<Furniture, { is: 'chair' }>): Fitted {
  const skin = skinOf(person);
  const { body } = person;
  const first = firstOf(keys);

  // The seat is where the thighs are with the feet on the floor: of a leg that is bent, since one held out straight slopes down.
  const seated = settle({ skin, supports: { floor: FLOOR }, contacts: [contacts.find((contact) => contact.do === 'feet') ?? { do: 'feet' }] }, { pose: first.pose, root: NONE, holds: holdsOf({}) });
  const start = seated.root;
  const pointsOf = (patches: readonly Patch[]): readonly Vec[] => patches.flatMap((patch) => skin.points(seated.frame, patch, RELAXED));
  const seat = clearance(pointsOf(SIDES.filter((side) => first.pose[`${side}.knee.flex`] > 45).map((side) => `${side}.thigh.back` as const)), FLOOR.top) + 1.6;
  const knee = seated.frame.legs.left.at.knee[2];
  // To stand up, one sits near the front, and the seat is clear of the calves all the way.
  const feet = contacts.filter((contact) => contact.do === 'feet' || contact.do === 'plant');
  const risen = keys.map(({ pose }) => settle({ skin, supports: { floor: FLOOR }, contacts: feet }, { pose, root: start, holds: holdsOf({}), anchors: seated.anchors }).frame);
  const calves = risen.flatMap((frame) => skin.points(frame, 'left.calf', RELAXED).filter(([, y]) => y < seat + 2));
  /** Near its front edge, no more of the thighs is over the seat than lies on it, pressed flat a little. */
  const edgeAt = (): number => {
    const flat: Setting = { skin, supports: { floor: FLOOR, seat: { top: level(seat) } }, contacts: without(contacts, 'arm', 'hand') };
    const thighs = keys.flatMap(({ pose }) => {
      const { frame, small } = settle(flat, { pose, root: start, holds: holdsOf({}), anchors: seated.anchors });
      return SIDES.flatMap((side) => skin.points(frame, `${side}.thigh.back`, small));
    });
    return Math.min(...thighs.flatMap(([, y, z]) => (y < seat - THIGH_GIVES ? [z] : [])));
  };
  const front = raised === true ? Math.min(knee - 22, ...calves.map(([, , z]) => z - 0.6)) : edge === true ? edgeAt() : knee - (clothUnder === undefined ? 11 : UNDER_KNEE);
  const deep = Math.max(edge === true ? 38 : 41, front - Math.min(...pointsOf(['seat']).map(([, , z]) => z)) + 1);
  const lift = raised === true ? clamp(seat - 41, 6, 12) : 0;
  // Its front edge is rounded, so that weight comes on to it gently.
  const seatTop: Support = { top: (_, z) => (z > front ? null : seat - 3 * Math.max(0, (z - front) / 5 + 1) ** 2) };

  // The arm rests stand clear of the hips and whatever is worn, as high as an elbow that hangs by the side.
  const sat = settle({ skin, supports: { floor: FLOOR, seat: seatTop }, contacts: without(contacts, 'arm', 'hand') }, { pose: first.pose, root: start, holds: holdsOf(first) });
  const trunkAndLegs = bodyPoints(person).filter((point) => armsShare(point) < ARMS);
  /** How far out the body is, posed so, where it is so high and so far forward. */
  const widest = (frame: Frame, isThere: (y: number, z: number) => boolean): number => {
    const posed = posePerson(person, frame);
    return Math.max(0, ...trunkAndLegs.map(({ of, index }) => posed.point(of, index)).flatMap(([x, y, z]) => (isThere(y, z) ? [Math.abs(x)] : [])));
  };
  const hips = widest(sat.frame, (y, z) => y > seat - 2 && y < sat.frame.trunk.at.ribs[1] + 6 && z < front) + 1;
  const shoulder = add(sat.frame.arms.left.at.shoulder, skin.shoulderShift(sat.frame, 'left'));
  const pushing = contacts.filter((contact) => contact.do === 'hand').find(({ on }) => on === 'arm rests');
  const held = pushing && heldEnd(skin, pushing.fingers, HELD_REST);
  const rest = held === undefined ? ARM_REST : HELD_REST;
  const palmAt = knee - (short === true ? BESIDE_THIGHS.behind : 2);
  const elbowHigh = shoulder[1] - body.upperArm;
  // Where hands hold their ends, the thighs pass the thumbs on the way up.
  const thumbs = held === undefined ? 0 : Math.max(...risen.map((frame) => widest(frame, (y, z) => Math.abs(y - elbowHigh) < 8 && Math.abs(z - palmAt) < 5))) + held.thumb;
  const restOut = Math.max(Math.max(hips, thumbs) + rest.half, shoulder[0] + 4);
  const [, forearm] = widthsAt(person, 'left.forearm', 0.2);
  const restHigh = shoulder[1] - Math.sqrt(body.upperArm ** 2 - (restOut - shoulder[0]) ** 2) * 0.985 - forearm / 2;
  const over = { rest, restOut, restHigh };
  const supports = { floor: FLOOR, seat: seatTop };
  let rests = levelRests(over, front + 2);
  // Palms that push are a little lower than that, which keeps the forearms off the wood behind them.
  if (held !== undefined) rests = gripRests({ ...over, restHigh: restHigh - (short === true ? BESIDE_THIGHS.below : 2) }, held, body.hand, palmAt);
  if (contacts.some((contact) => contact.do === 'arm')) {
    const lying = settle({ skin, supports: { ...supports, 'arm rests': levelRests(over, 0).support }, contacts }, { pose: first.pose, root: start, holds: holdsOf(first) });
    rests = levelRests(over, Math.max(...skin.points(lying.frame, 'left.fingers', lying.small).map(([, , z]) => z)) + 1);
  }

  // Each leg stands under the middle of its arm rest, nearly; a plain chair is as wide as who sits on it.
  const sideOut = edge === true ? hips - 1.5 : restOut;
  const wide = sideOut * 2 + 5.4;
  const legs = ([-1, 1] as const).flatMap((x) => [frontLegAt({ front, ...rests.size }), front - deep - 1].map((z) => {
    const at = (y: number): Vec => [x * sideOut, y, z];
    return [at(1), 1.7, at(9), 1.7] as const;
  }));
  return {
    supports: { ...supports, 'arm rests': rests.support },
    pieces: [
      ...chair({ front, seat: seat - lift, wide, deep, plain: edge === true, ...rests.size }).map((piece) => (edge === true ? { ...piece, gives: THIGH_GIVES } : piece)),
      ...(raised === true ? [cushion([0, seat, front - deep / 2 + 0.5], (restOut - rest.half) * 2 - 1, lift, deep - 1), ...wall(front - deep - BACK_LEANS - 3)] : []),
    ],
    shades: { sticks: legs, pad: { middle: [0, front - deep / 2], half: [sideOut + 3, deep / 2], height: seat - 5, blur: 13 } },
    tiled: true,
    start,
    ...(clothUnder && { carried: { piece: cloth([0, -0.3, 0], body.foot * 0.62, body.foot * 1.25), under: `${clothUnder}.sole` as const } }),
    // Sat on at its edge, most of a chair is behind the person.
    ...(edge === true && { seen: ([-1, 1] as const).flatMap((x) => [0, seat - lift + 48].map((y): Vec => [x * sideOut, y, front - deep - BACK_LEANS])) }),
  };
}

function fitCounter({ person: { body } }: Fitting, { away = 0, hands }: Extract<Furniture, { is: 'counter' }>): Fitted {
  const top = body.height * 0.58;
  const front = body.foot * 0.75 + 9 + away;
  const out = hands === undefined ? 20 : (body.upperArm + body.forearm) * hands;
  return {
    supports: { floor: FLOOR, counter: { top: level(top), handAt: (side) => [outward(side) * out, top, front + 6] } },
    pieces: counter(front, top),
    shades: { sticks: [], pad: { middle: [0, front + 26], half: [62, 24], height: 6, blur: 10 } },
    tiled: true,
    start: [0, body.thigh + body.shank + body.ankleHeight, 0],
  };
}

/** A table to hold on to, a band round its leg as high as the knee that works. */
function fitTable({ person: { body }, keys }: Fitting, { away }: Extract<Furniture, { is: 'table' }>): Fitted {
  const top = body.height * 0.58;
  const start: Vec = [0, body.thigh + body.shank + body.ankleHeight, 0];
  const [x, y] = placeFigure(body, firstOf(keys).pose, start).legs.right.at.knee;
  const leg = away + 7;
  const round = TABLE_LEG + 0.4;
  return {
    supports: { floor: FLOOR, table: { top: level(top), handAt: (side) => [outward(side) * 17, top, away + 6] } },
    pieces: table(away, top, x),
    shades: { sticks: [], pad: { middle: [x + 57, away + 35], half: [62, 33], height: top - 12, blur: 16 } },
    tiled: true,
    start,
    tied: ([[1, -1], [1, 1], [0, 1], [-1, 1], [-1, -1]] as const).map(([across, along]): Vec => [x + across * round, y - 1, leg + along * round]),
  };
}

/** How far a wall is from the shoulders of someone about to lean on it, in lengths of the arm: near enough for bent elbows, which spare the wrists. */
const TO_WALL = 0.92;
/** And how far (cm) the palms are above the shoulders, for the same reason. */
const HANDS_ABOVE = 11;
/** A wall to lean on, wider and taller than any picture, the palms on it a little wider apart than the shoulders, and a little higher than those are in the lowest key pose. */
function fitWall({ person, contacts, keys }: Fitting): Fitted {
  const skin = skinOf(person);
  const { body } = person;
  const start: Vec = [0, body.thigh + body.shank + body.ankleHeight, 0];
  const setting: Setting = { skin, supports: { floor: FLOOR }, contacts: without(contacts, 'hand') };
  const stood = settle(setting, { pose: firstOf(keys).pose, root: start, holds: holdsOf({}) });
  const shoulders = keys.map(({ pose }) => {
    const { frame } = settle(setting, { pose, root: start, holds: holdsOf({}), anchors: stood.anchors });
    return add(frame.arms.left.at.shoulder, skin.shoulderShift(frame, 'left'));
  });
  const [out, , z] = shoulders[0] ?? NONE;
  const high = Math.min(...shoulders.map(([, y]) => y));
  const face = z + (body.upperArm + body.forearm) * TO_WALL;
  return {
    supports: { floor: FLOOR, wall: { top: () => null, wall: face, slope: -90, handAt: (side) => [outward(side) * (out + 3), high + HANDS_ABOVE, face] } },
    pieces: wall(face, -1, 2400, 500),
    shades: { sticks: [] },
    tiled: true,
    start,
  };
}

/** A wall to slide the back down, where the back is as the movement starts. */
function fitWallBehind({ person, contacts, keys }: Fitting): Fitted {
  const skin = skinOf(person);
  const { body } = person;
  const start: Vec = [0, body.thigh + body.shank + body.ankleHeight, 0];
  const { frame, small } = settle({ skin, supports: { floor: FLOOR }, contacts: without(contacts, 'lean', 'hand') }, { pose: firstOf(keys).pose, root: start, holds: holdsOf({}) });
  const leaning = contacts.flatMap((contact) => (contact.do === 'lean' ? contact.by.flatMap((patch) => skin.points(frame, patch, small)) : []));
  const face = Math.min(...leaning.map(([, , z]) => z));
  return { supports: { floor: FLOOR, wall: { top: () => null, wall: face, behind: true } }, pieces: wall(face, 1, 2400, 500), shades: { sticks: [] }, tiled: true, start };
}

/** A step for the whole of both feet, a little ahead of the toes; and where the hand is on its rail, in reach of where one stands below. */
const STEP = { wide: 58, room: 5, behindHeel: 5, spare: 8 } as const;
const RAIL = { out: 30, high: 0.5, behind: 14, beyond: 26 } as const;
/** A step for one foot alone, the right one: how far out from the middle its edges are, and how much longer than the foot it is at each end. */
const STEP_BESIDE = { inner: 2.5, outer: 25, room: 5 } as const;
/** Its rail is farther out, beyond the step, and the hand on it well ahead, so that the elbow stays in front of the back. */
const RAIL_BESIDE = { out: 36, ahead: 24 } as const;
function fitStepBeside({ body }: Person, high: number): Fitted {
  const [behind, before] = [-body.foot * 0.25 - STEP_BESIDE.room, body.foot * 0.75 + STEP_BESIDE.room];
  const [x, z] = [-(STEP_BESIDE.inner + STEP_BESIDE.outer) / 2, (behind + before) / 2];
  const [wide, deep] = [STEP_BESIDE.outer - STEP_BESIDE.inner, before - behind];
  const railHigh = body.height * RAIL.high + high;
  return {
    supports: {
      floor: FLOOR,
      step: { top: (at) => (at > -STEP_BESIDE.inner ? null : high), ahead: 0 },
      rail: { top: () => null, bar: { at: (side) => [outward(side) * RAIL_BESIDE.out, railHigh, RAIL_BESIDE.ahead], way: [0, 0, 1], radius: RAIL_THICK } },
    },
    pieces: [...step([x, behind], high, wide, deep), ...handRail(-RAIL_BESIDE.out, railHigh, behind - 6, before + RAIL.beyond)],
    shades: { sticks: [], pad: { middle: [x, z], half: [wide / 2, deep / 2], height: 2, blur: 5 } },
    tiled: true,
    start: [0, body.thigh + body.shank + body.ankleHeight, 0],
  };
}
function fitStep({ person }: Fitting, { high, beside }: Extract<Furniture, { is: 'step' }>): Fitted {
  if (beside === true) return fitStepBeside(person, high);
  const { body } = person;
  const front = body.foot * 0.75 + STEP.room;
  const ahead = front + body.foot * 0.25 + STEP.behindHeel;
  const deep = body.foot + STEP.behindHeel + STEP.spare;
  const railHigh = body.height * RAIL.high + high / 2;
  return {
    supports: {
      floor: FLOOR,
      step: { top: (_, z) => (z < front ? null : high), ahead },
      rail: { top: () => null, bar: { at: (side) => [outward(side) * RAIL.out, railHigh, ahead * 0.9], way: [0, 0, 1], radius: RAIL_THICK } },
    },
    pieces: [...step([0, front], high, STEP.wide, deep), ...handRail(RAIL.out, railHigh, -RAIL.behind, front + deep + RAIL.beyond)],
    shades: { sticks: [], pad: { middle: [0, front + deep / 2], half: [STEP.wide / 2, deep / 2], height: 2, blur: 5 } },
    tiled: true,
    start: [0, body.thigh + body.shank + body.ankleHeight, 0],
  };
}

/** Open ground: nothing stands on it, and all of it goes back underfoot. */
function fitPath({ person: { body }, contacts }: Fitting): Fitted {
  const walk = contacts.find((contact) => contact.do === 'walk');
  if (walk === undefined) throw new Error('A path is there to be walked on.');
  return { supports: { floor: FLOOR }, pieces: [], shades: { sticks: [] }, start: [0, body.thigh + body.shank + body.ankleHeight, 0], goesBack: strideOf(body, walk) };
}

export function fit(furniture: Furniture, fitting: Fitting): Fitted {
  if (furniture.is === 'bed') return fitBed(fitting, furniture);
  if (furniture.is === 'chair') return fitChair(fitting, furniture);
  if (furniture.is === 'counter') return fitCounter(fitting, furniture);
  if (furniture.is === 'table') return fitTable(fitting, furniture);
  if (furniture.is === 'step') return fitStep(fitting, furniture);
  if (furniture.is === 'path') return fitPath(fitting);
  return furniture.behind === true ? fitWallBehind(fitting) : fitWall(fitting);
}
