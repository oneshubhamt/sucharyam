/**
 * The resting check: does the figure lie, sit and lean on things as a person does, and are its limbs seen
 * whole? It asks the finished surfaces themselves, not the contacts the movement was settled by. Each
 * question answers with what breaks a limit (`limits.ts`), in words.
 */

import type { Bearing } from '../../content/movements/movement.ts';
import type { Person, PosedPerson } from '../../source/core/motion/person.ts';
import { jointAt, outward } from '../../source/core/motion/skeleton.ts';
import { NONE, aboutX, add, apply, axis, clamp, degrees, dot, length, mix, mixVec, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import { freeRuns, longOf, strapWhere } from '../../source/core/motion/strap.ts';
import type { Shape, Showing } from '../../source/domain/figure-showing.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { ARMS, armsShare, bodyPoints, mostlyOn, type BodyPoint } from './body-points.ts';
import { outsideBox, type Piece } from './furniture.ts';
import { insideOf, type Triangle } from './inside.ts';
import { LIMITS, cm, inSeconds, type Faults } from './limits.ts';
import { bareArms, bearingPart } from './parts.ts';
import { skinOf } from './patches.ts';
import { settledAt } from './plan.ts';
import { moments, posedAt, type Stage } from './stage.ts';
import { clearance, gapFrom, supportOf } from './supports.ts';
import { stopAt, whereAt } from './timeline.ts';
import { ringAt, ringWhere, widthsAt, widthsOf } from './widths.ts';

/** Every part that bears weight meets what holds it: never off it while it is down, nor deep in it where a pose is held. */
export function restFaults(stage: Stage, count: number): Faults {
  const { person, movement, fitted, plan: { timeline } } = stage;
  const bearings = movement.bears.map((bearing) => ({ ...bearing, points: bearingPart(person, bearing.part), support: supportOf(fitted.supports, bearing.on) }));
  /** How far each part that is down at these key poses is above what holds it. */
  const gaps = (posed: PosedPerson, keys: readonly number[]): readonly { readonly part: Bearing['part']; readonly on: Bearing['on']; readonly gap: number }[] =>
    bearings
      .filter(({ lifted = [] }) => !keys.some((key) => lifted.includes(stopAt(timeline, key).name)))
      .map(({ part, on, points, support }) => ({ part, on, gap: gapFrom(support, points.map(({ of, index }) => posed.point(of, index))) }));
  const floats = (posed: PosedPerson, keys: readonly number[], when: string): Faults =>
    gaps(posed, keys).filter(({ gap }) => gap > LIMITS.off).map(({ part, on, gap }) => `${part} is ${cm(gap)} off the ${on}, ${when}`);
  const sinks = (posed: PosedPerson, key: number, when: string): Faults =>
    gaps(posed, [key])
      .filter(({ part, gap }) => -gap > LIMITS.in + (part.endsWith('calf') ? LIMITS.trouser : 0))
      .map(({ part, on, gap }) => `${part} is ${cm(-gap)} in the ${on}, ${when}`);
  const held = timeline.stops.flatMap(({ from, name }, key) => {
    const posed = posedAt(stage, from);
    return [...floats(posed, [key], name), ...sinks(posed, key, name)];
  });
  const passing = moments(stage, count).flatMap((seconds) => {
    const { from, gone } = whereAt(timeline, seconds);
    return floats(posedAt(stage, seconds), gone === 0 ? [from] : [from, from + 1], inSeconds(seconds));
  });
  return [...held, ...passing];
}

type Corners = readonly [BodyPoint, BodyPoint, BodyPoint];
/** Some of the body and its clothes, as triangles. */
function surfaceOf(person: Person, keep: (point: BodyPoint) => boolean): readonly Corners[] {
  const points = bodyPoints(person).filter(keep);
  return [...new Set(points.map(({ of }) => of))].flatMap((part) => {
    const { triangles } = part;
    const others = new Map(points.filter(({ of }) => of === part).map((point) => [point.index, point]));
    const corner = (at: number): BodyPoint | undefined => others.get(triangles[at] ?? -1);
    return Array.from({ length: triangles.length / 3 }, (_, index) => index * 3).flatMap((at) => {
      const [a, b, c] = [corner(at), corner(at + 1), corner(at + 2)];
      return a === undefined || b === undefined || c === undefined ? [] : [[a, b, c] as const];
    });
  });
}

/** How thick a pillow is on the way (0 to 1) from its middle to an edge. */
const plump = (part: number): number => Math.sqrt(Math.max(0, 1 - part ** 4));
/** Whether a point is in a round thing: a pillow's dent is too slight to matter here. */
function isIn(shape: Exclude<Shape, { is: 'box' }>, point: Vec): boolean {
  if (shape.is === 'rod') {
    const line = subtract(shape.to, shape.from);
    const part = dot(subtract(point, shape.from), line) / dot(line, line);
    return part >= 0 && part <= 1 && length(subtract(point, mixVec(shape.from, shape.to, part))) < mix(shape.radius, shape.end, part);
  }
  const from = subtract(point, shape.at);
  const [x, y, z] = [Math.abs(from[0]), Math.abs(from[1]), Math.abs(from[2])];
  if (shape.is === 'roll' || shape.is === 'spiral') return x < shape.half && Math.hypot(y, z) < shape.radius;
  return y < shape.half[1] * plump(x / shape.half[0]) * plump(z / shape.half[2]);
}
/** Deep enough in it to count. */
function isDeepIn({ shape, soft }: Piece, point: Vec): boolean {
  const deep = soft === true ? LIMITS.soft : LIMITS.hard;
  return shape.is === 'box' ? outsideBox(shape, point) < -deep : isIn(shape, point) && isIn(shape, add(point, [0, deep, 0]));
}

/** The arms are seen whole: not inside the body, its clothes, or a thing. */
export function buriedFaults(stage: Stage, count: number): Faults {
  const { person, fitted, movement: { contacts } } = stage;
  // A hand that rests on the person's own body presses the cloth and the flesh in a little.
  const onSelf = new Set(contacts.flatMap((contact) => (contact.do === 'hand' && contact.on.startsWith('own') ? [`${contact.side} hand`] : [])));
  // Seams and handles, drawn bare, hold nothing.
  const things = fitted.pieces.filter(({ line }) => line !== undefined);
  // The body without its arms.
  const body = surfaceOf(person, (point) => armsShare(point) < ARMS);
  const bodyCorners = [...new Set(body.flat())];
  // Every other point is plenty.
  const arms = bareArms(person).map(({ side, name, gives, points }) => ({ name: `${side} ${name}`, gives, points: points.filter((_, index) => index % 2 === 0) }));
  const skin = arms.flatMap(({ name, points, gives }) => points.map((point) => ({ point, gives, up: onSelf.has(name) ? LIMITS.hard : 0 })));
  return moments(stage, count).flatMap((seconds) => {
    const posed = posedAt(stage, seconds);
    const now = new Map(bodyCorners.map((point) => [point, posed.point(point.of, point.index)]));
    const at = (point: BodyPoint): Vec => now.get(point) ?? NONE;
    const surface = body.map(([a, b, c]): Triangle => [at(a), at(b), at(c)]);
    const { pelvis, neck } = posed.frame.trunk.at;
    const spine = unit(subtract(neck, pelvis));
    /** A little further out from the spine: the shirt and the flesh give by so much. */
    const pressed = (point: Vec, gives: number): Vec => {
      const from = subtract(point, pelvis);
      return add(point, scale(unit(subtract(from, scale(spine, dot(from, spine)))), gives));
    };
    const skinAt = skin.map(({ point: { of, index } }) => posed.point(of, index));
    const inside = [
      { what: 'the body or its clothes', is: insideOf(surface, skinAt.map((point, index) => add(pressed(point, skin[index]?.gives ?? 0), [0, skin[index]?.up ?? 0, 0]))) },
      { what: 'a thing', is: skinAt.map((point) => things.some((thing) => isDeepIn(thing, point))) },
    ].map(({ what, is }) => ({ what, points: new Set(skin.filter((_, index) => is[index] === true).map(({ point }) => point)) }));
    return arms.flatMap(({ name, points }) =>
      inside.flatMap(({ what, points: hidden }) => {
        const share = points.filter((point) => hidden.has(point)).length / points.length;
        return share > LIMITS.buried ? [`${(share * 100).toFixed(0)}% of the ${name} is in ${what}, ${inSeconds(seconds)}`] : [];
      }),
    );
  });
}

/** The feet of whoever stands at a counter stay clear of the front of its cupboards, though they could go in under the doors. */
export function toeFaults(stage: Stage): Faults {
  const { person, movement, fitted, plan } = stage;
  if (movement.furniture.is !== 'counter') return [];
  const boxes = fitted.pieces.flatMap(({ shape }) => (shape.is === 'box' ? [{ top: shape.at[1] + shape.size[1] / 2, front: shape.at[2] - shape.size[2] / 2 }] : []));
  const worktop = Math.max(...boxes.map(({ top }) => top));
  const front = Math.min(...boxes.filter(({ top }) => top < worktop).map((box) => box.front));
  const skin = skinOf(person);
  return plan.timeline.stops.flatMap(({ from, name }) => {
    const { frame, small } = settledAt(plan, from);
    return SIDES.flatMap((side) => {
      const room = front - Math.max(...skin.points(frame, `${side}.underfoot`, small).map(([, , z]) => z));
      return room < LIMITS.toeRoom ? [`the ${side} foot is ${cm(room)} from the cupboards, ${name}`] : [];
    });
  });
}

/** Hands on arm rests made to be gripped hold their ends: the fingers go round, touching them and not going in. */
export function gripFaults(stage: Stage): Faults {
  const { person, movement, fitted, plan } = stage;
  const hands = movement.contacts.flatMap((contact) => (contact.do === 'hand' && contact.on === 'arm rests' && supportOf(fitted.supports, contact.on).slope !== undefined ? [contact.side] : []));
  return plan.timeline.stops
    .filter(({ hands: held = 1 }) => held === 1)
    .flatMap(({ from, name }) => hands.flatMap((side) => {
      // The end that slopes, on this side.
      const end = fitted.pieces.map(({ shape }) => shape).find((shape) => shape.is === 'box' && shape.tipped !== undefined && shape.at[0] * outward(side) > 0);
      if (end?.is !== 'box') return [`the ${side} hand has nothing to hold`];
      const posed = posedAt(stage, from);
      const fingers = bearingPart(person, `${side}.fingers`).map(({ of, index }) => posed.point(of, index));
      const gap = Math.min(...fingers.map((point) => outsideBox(end, point)));
      const lowest = Math.min(...fingers.map((point) => apply(aboutX(-(end.tipped ?? 0)), subtract(point, end.at))[1]));
      return [
        ...(gap > LIMITS.hard ? [`the ${side} fingers are ${cm(gap)} off what they hold, ${name}`] : []),
        ...(-gap > LIMITS.hard ? [`the ${side} fingers are ${cm(-gap)} in what they hold, ${name}`] : []),
        ...(lowest > -end.size[1] / 2 ? [`the ${side} fingers do not go round what they hold, ${name}`] : []),
      ];
    }));
}

/** Hands on the person's own thighs lie on them to the fingertips, though a thigh is round. */
export function lapFaults({ person, movement: { contacts }, plan }: Stage): Faults {
  const skin = skinOf(person);
  const hands = contacts.flatMap((contact) => (contact.do === 'hand' && contact.on === 'own thigh' ? [contact.side] : []));
  return plan.timeline.stops.flatMap(({ from, name }) => {
    const { frame, small } = settledAt(plan, from);
    return hands.flatMap((side) => {
      const fingers = [...skin.points(frame, `${side}.fingers`, small)].sort((a, b) => b[2] - a[2]);
      const gap = clearance(fingers.slice(0, fingers.length / 4), skin.lap(frame, side, small, fingers[0] ?? NONE));
      return gap > LIMITS.off || -gap > LIMITS.hard ? [`the ${side} fingertips are ${cm(gap)} off the thigh, ${name}`] : [];
    });
  });
}

/** Whether a point is in the smallest upright box about some others. */
function within(points: readonly Vec[]): (point: Vec) => boolean {
  const sides = ([0, 1, 2] as const).map((way) => {
    const along = points.map((point) => point[way]);
    return { way, least: Math.min(...along), most: Math.max(...along) };
  });
  return (point) => sides.every(({ way, least, most }) => point[way] > least && point[way] < most);
}

/** No foot is in the other leg, or shows through its trousers. */
export function crossedFaults(stage: Stage, count: number): Faults {
  const { person } = stage;
  const legs = SIDES.map((side) => ({
    side,
    foot: bodyPoints(person).filter((point) => point.part === 'skin' && mostlyOn(point) === `${side}.foot`),
    other: surfaceOf(person, (point) => mostlyOn(point).startsWith(side === 'left' ? 'right' : 'left') && armsShare(point) < ARMS),
  }));
  return moments(stage, count).flatMap((seconds) => {
    const posed = posedAt(stage, seconds);
    const at = ({ of, index }: BodyPoint): Vec => posed.point(of, index);
    return legs.flatMap(({ side, foot, other }) => {
      // Feet are mostly nowhere near the other leg, which is quickly seen.
      const near = foot.map(at).filter(within([...new Set(other.flat())].map(at)));
      if (near.length === 0) return [];
      const share = insideOf(other.map(([a, b, c]): Triangle => [at(a), at(b), at(c)]), near).filter(Boolean).length / foot.length;
      return share > LIMITS.buried ? [`${(share * 100).toFixed(0)}% of the ${side} foot is in the other leg, ${inSeconds(seconds)}`] : [];
    });
  });
}

/** No wrist is folded sharply, least of all one that bears weight. */
export function wristFaults(stage: Stage, count: number): Faults {
  const { plan: { timeline }, movement: { bears } } = stage;
  const loaded = (side: Side, seconds: number): boolean => {
    const { from, gone } = whereAt(timeline, seconds);
    const keys = (gone === 0 ? [from] : [from, from + 1]).map((key) => stopAt(timeline, key).name);
    return bears.some(({ part, lifted = [] }) => part === `${side}.hand.heel` && !keys.some((key) => lifted.includes(key)));
  };
  return [...timeline.stops.map(({ from }) => from), ...moments(stage, count)].flatMap((seconds) => {
    const { arms } = posedAt(stage, seconds).frame;
    return SIDES.flatMap((side) => {
      const { hand, forearm } = arms[side].turn;
      const bend = degrees(Math.acos(clamp(dot(axis(hand, 1), axis(forearm, 1)), -1, 1)));
      return bend > (loaded(side, seconds) ? LIMITS.wristLoaded : LIMITS.wristBend) ? [`${side} wrist is bent ${bend.toFixed(0)} degrees, ${inSeconds(seconds)}`] : [];
    });
  });
}

/** Where the limbs' widths are watched: each segment, the joints it runs between, and how far along it. */
const RINGS = [
  ['upperArm', 'shoulder', 'elbow', [0.45, 0.6, 0.75]],
  ['forearm', 'elbow', 'wrist', [0.2, 0.35, 0.5, 0.7, 0.88, 0.95]],
  ['thigh', 'hip', 'knee', [0.4, 0.6, 0.8]],
  ['shank', 'knee', 'ankle', [0.25, 0.45, 0.7]],
] as const;

/** How many places are asked between one of a strap's own places and the next. */
const ALONG_IT = 8;
/** Between the leg and what holds it, a strap goes through neither the body nor what lies about; and it neither gives nor, if it is a band, hangs loose. */
export function strapFaults(stage: Stage, showing: Showing, count: number): Faults {
  const { person, fitted } = stage;
  const { strap } = showing;
  if (strap === undefined) return [];
  const body = surfaceOf(person, (point) => !mostlyOn(point).endsWith('hand'));
  const things = fitted.pieces.filter(({ line }) => line !== undefined);
  const free = freeRuns(strap);
  const longs: number[] = [];
  const through = moments(stage, count).flatMap((seconds) => {
    const posed = posedAt(stage, seconds);
    const at = ({ of, index }: BodyPoint): Vec => posed.point(of, index);
    const where = strapWhere(person, posed.frame, strap);
    longs.push(longOf(where));
    const asked = free.flatMap((index) => Array.from({ length: ALONG_IT }, (_, step) => mixVec(where[index - 1] ?? NONE, where[index] ?? NONE, (step + 0.5) / ALONG_IT)));
    const inBody = insideOf(body.map(([a, b, c]): Triangle => [at(a), at(b), at(c)]), asked);
    return asked.some((point, index) => inBody[index] === true || things.some((thing) => isDeepIn(thing, point))) ? [`the strap goes through something, ${inSeconds(seconds)}`] : [];
  });
  const [least, most] = [Math.min(...longs), Math.max(...longs)];
  if (strap.slack !== undefined) return [...through, ...(least < strap.slack - LIMITS.hard ? [`the band hangs ${cm(strap.slack - least)} loose`] : [])];
  return [...through, ...(most - least > LIMITS.off ? [`the strap is ${cm(most - least)} longer at one moment than at another`] : [])];
}

/** No limb is pinched thin or swollen by the way it is bent and turned. */
export function widthFaults(stage: Stage, count: number): Faults {
  const { person } = stage;
  const rings = SIDES.flatMap((side) =>
    RINGS.flatMap(([name, from, to, places]) =>
      places.map((along) => {
        const segment = `${side}.${name}` as const;
        return { segment, along, from: `${side}.${from}` as const, to: `${side}.${to}` as const, ring: ringAt(person, segment, along), was: widthsAt(person, segment, along) };
      }),
    ),
  );
  return moments(stage, count).flatMap((seconds) => {
    const posed = posedAt(stage, seconds);
    return rings.flatMap(({ segment, along, from, to, ring, was }) => {
      const now = widthsOf(ringWhere(ring, ({ of, index }) => posed.point(of, index)), subtract(jointAt(posed.frame, to), jointAt(posed.frame, from)));
      const change = Math.max(Math.abs(now[0] / was[0] - 1), Math.abs(now[1] / was[1] - 1));
      return change <= (along === 0.95 ? LIMITS.wrist : LIMITS.width) ? [] : [`${segment} at ${String(along)} is ${(change * 100).toFixed(0)}% wider or thinner than at rest, ${inSeconds(seconds)}`];
    });
  });
}
