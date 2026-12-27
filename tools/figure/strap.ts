/** A strap or a band, laid round a leg as that leg is made, and how far a hand that holds its end may go. */

import type { Contact, Strapped } from '../../content/movements/movement.ts';
import type { Person, Small } from '../../source/core/motion/person.ts';
import { longOf, strapWhere } from '../../source/core/motion/strap.ts';
import { outward, type Frame } from '../../source/core/motion/skeleton.ts';
import { NONE, add, apply, back, length, mixVec, reversed, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import type { Strap } from '../../source/domain/figure-showing.ts';
import type { LimbSegment } from '../../source/domain/figure-person.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { bodyPoints, mostlyOn, restOf } from './body-points.ts';
import { armTo, elbowSwung, handTurn, withArm } from './limbs.ts';
import type { Skin } from './patches.ts';

type Place = Strap['points'][number];
type Draw = Extract<Contact, { do: 'draw' }>;

/** How wide (cm) it lies on the body, and gathered in a hand. */
const WIDE = 3.8;
const GATHERED = 1.7;
/** The hollow of a fist round something so thin: along the hand from the wrist, in lengths of the hand, and so far (cm) on its palm's side; and how far its fingers close (as `Small.grip`). */
const FIST = { along: 0.5, off: 1.9, grip: 0.92 } as const;
/** It lies this far (cm) off the skin or the cloth. */
const OFF = 0.35;
/** Half as wide as a fist, along what it holds, and how long an end hangs out of it. */
const HALF_FIST = 4.2;
const END = 5;
/** How many places it has round a leg. */
const ROUND = 11;
/** How far (cm) it goes on beside the leg before it makes for the hand. */
const PAST = 2.5;
/** Points this near (cm) to where it lies make the shape of the leg there. */
const SLAB = 1.6;

/** Where it goes round: the part it goes with, how far along that, in the part's own directions, and the way the leg presses on it. */
const LOOPS = {
  thigh: { on: 'thigh', also: [], along: 1, at: (length_: number) => -length_ * 0.68, presses: [0, 0, -1] },
  knee: { on: 'shank', also: ['thigh'], along: 1, at: () => -1, presses: [0, 0, -1] },
  ankle: { on: 'shank', also: ['foot'], along: 1, at: (length_: number) => -length_ * 0.94, presses: [0, 0, 1] },
  sole: { on: 'foot', also: ['toes'], along: 2, at: (length_: number) => length_ * 0.35, presses: [0, -1, 0] },
} as const satisfies Record<Strapped['round'], { readonly on: 'thigh' | 'shank' | 'foot'; readonly also: readonly LimbSegment[]; readonly along: 1 | 2; readonly at: (length: number) => number; readonly presses: Vec }>;

type Flat = readonly [across: number, out: number];
/** The outside of some points, from the one furthest left, over the top, to the one furthest right. */
function overTop(points: readonly Flat[]): readonly Flat[] {
  const line: Flat[] = [];
  for (const next of [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
    for (;;) {
      const [a, b] = [line.at(-2), line.at(-1)];
      if (a === undefined || b === undefined || (b[0] - a[0]) * (next[1] - a[1]) - (b[1] - a[1]) * (next[0] - a[0]) < 0) break;
      line.pop();
    }
    line.push(next);
  }
  return line;
}

/** Places evenly spread along a line. */
function spread(line: readonly Vec[], count: number): readonly Vec[] {
  const whole = longOf(line);
  return Array.from({ length: count }, (_, index) => {
    let left = (whole * index) / (count - 1);
    for (const [step, from] of line.entries()) {
      const to = line[step + 1];
      if (to === undefined) return from;
      const long = length(subtract(to, from));
      if (left <= long) return mixVec(from, to, long === 0 ? 0 : left / long);
      left -= long;
    }
    return line.at(-1) ?? NONE;
  });
}

/** Round the leg, on the side that presses on it, from the figure's left to its right. */
export function loopOf(person: Person, { round, side }: Strapped): readonly Place[] {
  const { on, also, along, at, presses } = LOOPS[round];
  const segment = `${side}.${on}` as const;
  const rest = restOf(person, segment);
  const { body } = person;
  const level = at(on === 'thigh' ? body.thigh : on === 'shank' ? body.shank : body.foot);
  const inward = back(rest.turn);
  const its = new Set([segment, ...also.map((other) => `${side}.${other}`)]);
  const near = bodyPoints(person)
    .filter((point) => point.part !== 'shirt' && its.has(mostlyOn(point)))
    .map((point) => apply(inward, subtract(point.at, rest.at)))
    .filter((point) => Math.abs(point[along] - level) < SLAB);
  const out = presses[1] === 0 ? 2 : 1;
  const way = presses[out];
  const placed = overTop(near.map((point): Flat => [point[0], point[out] * way])).map(([x, y]): Vec => (out === 2 ? [x, level, y * way] : [x, y * way, level]));
  const middle = scale(placed.reduce<Vec>(add, NONE), 1 / Math.max(1, placed.length));
  const outside = placed.map((point) => {
    const from = subtract(point, middle);
    return add(point, scale(unit(from), OFF));
  });
  // From the widest place on either side it goes on straight, past the leg.
  const past = (point: Vec): Vec => subtract(point, scale(presses, PAST));
  const [left, right] = [outside[0] ?? middle, outside.at(-1) ?? middle];
  const across: Vec = along === 1 ? [0, 1, 0] : [0, 0, 1];
  return reversed([past(left), ...spread(outside, ROUND), past(right)]).map((point) => ({ on: segment, at: point, across, wide: WIDE }));
}

/** Where the strap leaves the leg for this hand: at its own side, or, when one hand holds both ends, between them. */
function leaves(person: Person, frame: Frame, loop: readonly Place[], side: Side, alone: boolean): Vec {
  const where = strapWhere(person, frame, { points: loop });
  const [left, right] = [where.at(0) ?? NONE, where.at(-1) ?? NONE];
  return alone ? mixVec(left, right, 0.5) : side === 'left' ? left : right;
}

/** What the settling knows of a strap: where it lies on whom, and the hands that hold it. */
export interface Worn {
  readonly person: Person;
  readonly loop: readonly Place[];
  readonly hands: readonly Side[];
}
interface Held {
  readonly frame: Frame;
  readonly small: Small;
  /** How long the strap is from the leg to this hand. */
  readonly long: number;
}

/** Where a hand keeps the strap as it leaves the fist, in the hand's own directions. */
function exitOf(skin: Skin, side: Side, along: number): Vec {
  return [-FIST.off * outward(side), -skin.body.hand * FIST.along, along];
}

/** A hand draws the strap: as far from the leg as the strap is long, on the way from there to the shoulder, or to a place beside it. */
export function handDraws(skin: Skin, { person, loop, hands }: Worn, { frame, small }: Pick<Held, 'frame' | 'small'>, { side, reach, toward = NONE, swing }: Draw, long?: number): Held {
  const { body } = skin;
  const arm = body.upperArm + body.forearm;
  const free = frame.arms[side];
  const from = leaves(person, frame, loop, side, hands.length === 1);
  const exit = exitOf(skin, side, HALF_FIST);
  let held = frame;
  let away = long ?? 0;
  for (let i = 0; i < 6; i += 1) {
    const shift = skin.shoulderShift(held, side);
    const goal = add(add(free.at.shoulder, shift), scale([toward[0] * outward(side), toward[1], toward[2]], arm));
    const way = unit(subtract(goal, from));
    if (long === undefined) away = Math.max(0, length(subtract(goal, from)) - reach * arm);
    const { elbow, wrist } = held.arms[side].at;
    // The hand goes on where the forearm points, its palm to the middle.
    const turn = handTurn(side, i === 0 ? scale(way, -1) : subtract(wrist, elbow), [-outward(side), 0, 0]);
    const place = subtract(subtract(add(from, scale(way, away)), apply(turn, exit)), shift);
    held = withArm(frame, side, elbowSwung(armTo(body, free, place, turn), side, swing, 1));
  }
  return { frame: held, small: { ...small, grip: { ...small.grip, [side]: FIST.grip } }, long: away };
}

/** The whole strap: from the end that hangs out of one hand, through it, round the leg, and to the other end; or, tied to something, from there and back. */
export function strapOf(skin: Skin, loop: readonly Place[], hands: readonly Side[], tied?: readonly Vec[]): Strap['points'] {
  if (tied !== undefined) {
    const half = tied.map((at): Place => ({ at, across: [0, 1, 0], wide: WIDE }));
    const middle = Math.floor(half.length / 2);
    return [...reversed(half.slice(0, middle + 1)), ...loop, ...reversed(half.slice(middle))];
  }
  const inHand = (side: Side, off: number): readonly Place[] => {
    const at = (along: number, drop = 0): Vec => add(exitOf(skin, side, along), [off, drop, 0]);
    const across: Vec = [0, 1, 0];
    return [
      { on: `${side}.hand`, at: at(-HALF_FIST - END, -1.5), across, wide: GATHERED * 1.5 },
      ...[-HALF_FIST, 0, HALF_FIST].map((along): Place => ({ on: `${side}.hand`, at: at(along), across, wide: GATHERED })),
    ];
  };
  // The loop goes from the figure's left to its right, and so do the hands.
  const [first = 'left', last = first] = SIDES.filter((side) => hands.includes(side));
  const alone = hands.length === 1;
  return [...inHand(first, alone ? 0.4 : 0), ...loop, ...reversed(inHand(last, alone ? -0.4 : 0))];
}
