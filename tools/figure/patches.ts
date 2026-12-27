/**
 * Where a body touches things: patches of its own surface, picked once by the way they face, and read
 * wherever the body is posed. No point is named by its number, so a new body needs nothing changed here.
 */

import type { LimbPatch, Patch } from '../../content/movements/movement.ts';
import { posePerson, shoulderShift, type Person, type PosedPerson, type Small } from '../../source/core/motion/person.ts';
import { outward, type Frame } from '../../source/core/motion/skeleton.ts';
import { add, apply, back, cross, dot, length, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import type { LimbSegment, SegmentId } from '../../source/domain/figure-person.ts';
import type { Body, Side } from '../../source/domain/figure.ts';
import { ARMS, along, armsShare, bodyPoints, isLong, restOf, type BodyPoint } from './body-points.ts';
import type { Surface } from './supports.ts';

/** The body as the settling knows it: its lengths, and where its surface is once posed. */
export interface Skin {
  readonly body: Body;
  points(frame: Frame, patch: Patch, small: Small): readonly Vec[];
  /** The top of a thigh, or of the front of someone lying on the back, as it is, clothes and all, around a hand at `about`: how high it is at a point (x, z). */
  lap(frame: Frame, of: Side | 'front', small: Small, about: Vec): Surface;
  /** From the skeleton's shoulder to this body's own, as posed. */
  shoulderShift(frame: Frame, side: Side): Vec;
}

interface Where {
  /** The ways it faces, in its segment's own directions as the body stands: outward (from the middle of the body), up, forward. */
  readonly faces: readonly Vec[];
  /** How nearly (as a cosine) its points face one of those ways; `ANY`, however they face. */
  readonly nearly?: number;
  /** Which stretch of its segment, from its own joint (0) to the next (1). */
  readonly from?: number;
  readonly to?: number;
  /** At least so many centimetres above its segment's joint. */
  readonly above?: number;
  /** At most so many points. */
  readonly count?: number;
  /** Skin and hair alone, not clothes; of a hand, only this much of it. */
  readonly bare?: 'skin' | 'without the thumb' | 'the thumb' | 'the fingers';
}
const ANY = -2;
/** A point belongs to a patch when its segments carry at least this much of it. */
const BELONGS = 0.55;
/** Points closer than this (cm, squared) add nothing. */
const CLOSE = 0.5;

const OUT: Vec = [1, 0, 0];
const IN: Vec = [-1, 0, 0];
const DOWN: Vec = [0, -1, 0];
const BACK: Vec = [0, 0, -1];
const FRONT: Vec = [0, 0, 1];
const ROUND: readonly Vec[] = [OUT, IN, FRONT, BACK, [-1, -0.4, 0], [1, -0.4, 0]];

/** As close as it takes to feel one leg on the other wherever they cross. */
const LEG_LENGTH = { count: 60, nearly: 0.5 } as const;

/** Each patch of a limb: the segment it is on, any other it may reach on to, and where. */
const LIMB: Readonly<Record<LimbPatch, readonly [on: LimbSegment, also: LimbSegment | 'pelvis' | 'chest' | null, Where]>> = {
  'buttock': ['thigh', 'pelvis', { faces: [BACK, [0, -0.4, -1], [0, 0.4, -1], [0, 0.8, -1], [0, -0.2, -1], FRONT], from: -0.4, to: 0.22, count: 46, nearly: 0.1 }],
  'thigh.back': ['thigh', null, { faces: [BACK, [0, 0.4, -1]], from: 0.1, to: 0.85 }],
  'thigh.inner': ['thigh', null, { faces: [IN], from: 0.2, to: 1, ...LEG_LENGTH }],
  'thigh.front': ['thigh', null, { faces: [FRONT], from: 0.35, to: 0.95, count: 24, nearly: 0.8 }],
  'knee.back': ['thigh', 'shank', { faces: [BACK], from: 0.82, to: 1.12 }],
  'knee.front': ['thigh', 'shank', { faces: [FRONT], from: 0.9, to: 1.08 }],
  'knee.side': ['thigh', 'shank', { faces: [OUT], from: 0.8, to: 1.2 }],
  'calf': ['shank', null, { faces: [BACK, [0.4, 0, -1], [-0.4, 0, -1]], from: 0.1, to: 0.95, count: 40, nearly: 0.75 }],
  'shank.inner': ['shank', null, { faces: [IN], from: 0, to: 1, ...LEG_LENGTH }],
  'foot.inner': ['foot', 'toes', { faces: [IN], ...LEG_LENGTH }],
  'ankle.side': ['shank', 'foot', { faces: [OUT], from: 0.6, to: 1.3 }],
  'heel': ['foot', null, { faces: [BACK, [0, -0.5, -1], [0, -1, -1], [0, -1, -0.5], [0, 0.4, -1]], nearly: 0.75 }],
  'sole': ['foot', null, { faces: [DOWN], count: 16, nearly: 0.8 }],
  'ball': ['toes', 'foot', { faces: [DOWN], nearly: 0.8 }],
  // All a foot rolls over, from the back of the heel to the tips of the toes.
  'underfoot': ['foot', 'toes', { faces: [DOWN, [0, -1, -1], [0, -0.5, -1], [0, -1, 1], [0, -0.5, 1]], count: 70, nearly: 0.75, bare: 'skin' }],
  'hip.side': ['thigh', 'pelvis', { faces: [OUT, [1, 0.3, 0], [1, 0, -0.3], [1, 0, 0.3]], from: -0.35, to: 0.35 }],
  'shoulder.side': ['upperArm', 'chest', { faces: [OUT, [1, 0.4, 0], [1, 0, -0.5], [1, 0.3, -0.5], [1, 0, -1], [1, -0.3, 0]], from: -0.3, to: 0.4 }],
  'arm': ['upperArm', 'forearm', { faces: [OUT, IN, FRONT, BACK], from: 0.5, to: 1.2, count: 40, nearly: 0.5, bare: 'skin' }],
  'elbow': ['upperArm', 'forearm', { faces: ROUND, from: 0.82, to: 1.2, count: 26, nearly: ANY, bare: 'skin' }],
  'forearm': ['forearm', null, { faces: ROUND, from: 0.12, to: 0.85, count: 34, nearly: ANY, bare: 'skin' }],
  'hand.heel': ['hand', null, { faces: ROUND, from: -0.4, to: 0.4, count: 30, nearly: ANY, bare: 'without the thumb' }],
  'knuckles': ['hand', null, { faces: ROUND, from: 0.55, to: 0.92, count: 30, nearly: ANY, bare: 'without the thumb' }],
  'fingers': ['hand', null, { faces: ROUND, count: 220, nearly: ANY, bare: 'the fingers' }],
  'thumb': ['hand', null, { faces: ROUND, count: 80, nearly: ANY, bare: 'the thumb' }],
  'palm': ['hand', null, { faces: [IN], count: 14, nearly: 0.55, bare: 'skin' }],
};
const MIDDLE: Readonly<Record<Exclude<Patch, `${Side}.${string}`>, readonly [on: readonly [SegmentId, ...SegmentId[]], Where]>> = {
  'head.back': [['head'], { faces: [BACK, [0, 0.4, -1], [0, -0.4, -1], [0.3, 0, -1], [-0.3, 0, -1]], bare: 'skin' }],
  'head.left': [['head'], { faces: [[1, 0, 0], [1, 0.3, 0], [1, 0, -0.4]], bare: 'skin' }],
  'head.right': [['head'], { faces: [[-1, 0, 0], [-1, 0.3, 0], [-1, 0, -0.4]], bare: 'skin' }],
  'blades': [['chest'], { faces: [BACK, [0, 0.4, -1], [0, -0.4, -1], [0.3, 0, -1], [-0.3, 0, -1], [0, 0.8, -1]], above: 4, count: 24 }],
  'chest.front': [['chest'], { faces: [FRONT, [0.4, 0, 1], [-0.4, 0, 1], [0, 0.4, 1], [0, -0.4, 1]], above: 4, count: 24, nearly: 0.6 }],
  'hips.front': [['pelvis', 'left.thigh', 'right.thigh'], { faces: [FRONT, [0.6, 0, 1], [-0.6, 0, 1], [0, 0.4, 1]], above: -12, count: 24, nearly: 0.6 }],
  'seat': [['pelvis', 'left.thigh', 'right.thigh'], { faces: [BACK, [0, -0.4, -1], [0, -1, -1], [0, -1, -0.4], [0, 0.4, -1]], count: 30, nearly: 0.6 }],
};

function may(point: BodyPoint, on: SegmentId, bare: Where['bare']): boolean {
  // Flesh and trousers bear weight; the loose hem of a shirt does not.
  if (bare === undefined) return point.part !== 'shirt' || !/pelvis|thigh/u.test(on);
  if (point.part !== 'skin' && (point.part !== 'hair' || point.bun)) return false;
  if (bare === 'without the thumb') return point.thumb <= 0.1;
  if (bare === 'the thumb') return point.thumb >= 0.6;
  return bare === 'skin' || point.fingers >= 0.6;
}

const farther = (a: Vec, b: Vec): number => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** The points furthest each way, then more spread as evenly as can be over what faces those ways. */
function pick(person: Person, segments: readonly [SegmentId, ...SegmentId[]], where: Where): readonly BodyPoint[] {
  const [on] = segments;
  const { from = -Infinity, to = Infinity, above = -Infinity, nearly = 0.85, count = 12 } = where;
  const rest = restOf(person, on);
  const inward = back(rest.turn);
  const near = bodyPoints(person)
    .filter((point) => segments.reduce((sum, segment) => sum + (point.carriedBy.get(segment) ?? 0), 0) >= BELONGS && may(point, on, where.bare))
    .filter(({ at }) => {
      const part = isLong(on) ? along(person, on, at) : 0;
      return part >= from && part <= to;
    })
    .map((point) => ({ point, at: apply(inward, subtract(point.at, rest.at)), normal: apply(inward, point.normal) }))
    .filter(({ at }) => at[1] >= above);
  const [first] = near;
  if (first === undefined) return [];
  const faces = where.faces.map(unit);
  const picked = new Set(faces.map((face) => near.reduce((best, one) => (dot(one.at, face) > dot(best.at, face) ? one : best), first)));
  const facing = near.filter(({ normal }) => faces.some((face) => dot(normal, face) > nearly));
  while (picked.size < count) {
    let [furthest, most] = [facing[0], CLOSE];
    for (const one of facing) {
      let least = Infinity;
      for (const { at } of picked) least = Math.min(least, farther(one.at, at));
      if (least > most) [furthest, most] = [one, least];
    }
    if (furthest === undefined || most === CLOSE) break;
    picked.add(furthest);
  }
  return [...picked].map(({ point }) => point);
}

const isMiddle = (patch: Patch): patch is keyof typeof MIDDLE => patch in MIDDLE;

function patchOf(person: Person, patch: Patch): readonly BodyPoint[] {
  if (isMiddle(patch)) {
    const [on, where] = MIDDLE[patch];
    return pick(person, on, where);
  }
  const side = patch.startsWith('left') ? 'left' : 'right';
  const found = Object.entries(LIMB).find(([name]) => patch === `${side}.${name}`);
  if (found === undefined) throw new Error(`${patch} is not a part of the body's surface.`);
  const [, [on, also, where]] = found;
  const faces = where.faces.map(([x, y, z]): Vec => [x * outward(side), y, z]);
  const other = also === null ? [] : [also === 'pelvis' || also === 'chest' ? also : (`${side}.${also}` as const)];
  return pick(person, [`${side}.${on}`, ...other], { ...where, faces });
}

/** Of a leg seen from above, what faces up at least this much (as a cosine), and is within so many cm, makes its top there. */
const FACES_UP = 0.3;
const CLOSE_BY = 8;
/** A hand and what is close by reach this far (cm) from its middle. */
const HAND_REACHES = 24;
/** Of the cloth's own triangles there every third, which is plenty, each as three points. */
const lapCloth = (of: Side | 'front'): 'shirt' | 'trousers' => (of === 'front' ? 'shirt' : 'trousers');
function lapOf(person: Person, of: Side | 'front'): readonly (readonly [number, number, number])[] {
  const cloth = lapCloth(of);
  const { triangles } = person.parts[cloth];
  const isThere = ({ carriedBy, at, normal }: BodyPoint): boolean => (of === 'front' ? armsShare({ carriedBy }) < ARMS && normal[2] > 0 : (carriedBy.get(`${of}.thigh`) ?? 0) >= BELONGS && along(person, `${of}.thigh`, at) > 0.12);
  const on = new Set(bodyPoints(person).filter((point) => point.part === cloth && isThere(point)).map(({ index }) => index));
  return Array.from({ length: triangles.length / 9 }, (_, index) => [...triangles.subarray(index * 9, index * 9 + 3)])
    .flatMap(([a, b, c]) => (a !== undefined && b !== undefined && c !== undefined && on.has(a) && on.has(b) && on.has(c) ? [[a, b, c] as const] : []));
}

const known = new WeakMap<Person, Skin>();
/** One person's surface. Each patch is picked when first asked for. */
export function skinOf(person: Person): Skin {
  const had = known.get(person);
  if (had !== undefined) return had;
  const patches = new Map<Patch, readonly BodyPoint[]>();
  const laps = new Map<Side | 'front', ReturnType<typeof lapOf>>();
  let last: { readonly posed: PosedPerson; readonly small: Small } | null = null;
  const posedAs = (frame: Frame, small: Small): PosedPerson => {
    // One pose is asked about many times over.
    if (last === null || last.posed.frame !== frame || last.small !== small) last = { posed: posePerson(person, frame, small), small };
    return last.posed;
  };
  const skin: Skin = {
    body: person.body,
    points(frame, patch, small) {
      const posed = posedAs(frame, small);
      const points = patches.get(patch) ?? patchOf(person, patch);
      patches.set(patch, points);
      return points.map(({ of, index }) => posed.point(of, index));
    },
    lap(frame, of, small, about) {
      const posed = posedAs(frame, small);
      const triangles = laps.get(of) ?? lapOf(person, of);
      laps.set(of, triangles);
      const corner = (index: number): Vec => posed.point(person.parts[lapCloth(of)], index);
      const tops = triangles.flatMap(([first, second, third]) => {
        const [a, b, c] = [corner(first), corner(second), corner(third)];
        const at = scale(add(add(a, b), c), 1 / 3);
        const faces = unit(cross(subtract(b, a), subtract(c, a)));
        return faces[1] > FACES_UP && length(subtract(at, about)) < HAND_REACHES ? [{ at, faces }] : [];
      });
      // A thigh is round: none of it is above the plane of any piece of it close by.
      return (x, z) => {
        let lowest = Infinity;
        for (const { at, faces } of tops) {
          const [across, on] = [x - at[0], z - at[2]];
          if (across * across + on * on < CLOSE_BY ** 2) lowest = Math.min(lowest, at[1] - (across * faces[0] + on * faces[2]) / faces[1]);
        }
        return lowest === Infinity ? null : lowest;
      };
    },
    shoulderShift: (frame, side) => shoulderShift(person, frame, side),
  };
  known.set(person, skin);
  return skin;
}
