/** The points of a person's surface, each with what carries it: what the settling and its check are worked out from. */

import type { BodyPart, Person } from '../../source/core/motion/person.ts';
import { dot, subtract, type Vec } from '../../source/core/motion/space.ts';
import type { Bone, PartId, SegmentId } from '../../source/domain/figure-person.ts';

/** What is seen of a person, but for the eyes. */
const SEEN = ['skin', 'shirt', 'trousers', 'hair'] as const satisfies readonly PartId[];

export interface BodyPoint {
  readonly part: (typeof SEEN)[number];
  /** The part's own columns, and which of its points this is. */
  readonly of: BodyPart;
  readonly index: number;
  /** Where it was, and which way it faced, as the body was modelled. */
  readonly at: Vec;
  readonly normal: Vec;
  /** How much of it (0 to 1) each segment carries: the whole hand as one, the collar bone shared between chest and upper arm. */
  readonly carriedBy: ReadonlyMap<SegmentId, number>;
  readonly fingers: number;
  readonly thumb: number;
  /** Hair tied in a bun, which gives way to a pillow. */
  readonly bun: boolean;
}

/** Hair this far (cm) inside its edge is a bun. */
const BUN = 29;

type Share = readonly [segment: SegmentId, share: number];

/** The small parts of the arm go with the whole ones. */
function shared(id: SegmentId, share: number): readonly Share[] {
  const side = id.startsWith('left') ? 'left' : 'right';
  if (id === `${side}.clavicle`) return [['chest', share / 2], [`${side}.upperArm`, share / 2]];
  if (id === `${side}.upperArmNear` || id === `${side}.upperArmMid`) return [[`${side}.upperArm`, share]];
  if (id === `${side}.forearmNear` || id === `${side}.forearmMid`) return [[`${side}.forearm`, share]];
  if (id === `${side}.fingers` || id === `${side}.tips` || id === `${side}.thumb`) return [[`${side}.hand`, share]];
  return [[id, share]];
}

function sharesOf(bone: Bone): readonly Share[] {
  if (typeof bone === 'string') return shared(bone, 1);
  const [from, to, part] = bone;
  return [...shared(from, 1 - part), ...shared(to, part)];
}

const vecAt = (list: Float32Array, index: number): Vec => [list[index * 3] ?? 0, list[index * 3 + 1] ?? 0, list[index * 3 + 2] ?? 0];

function pointsOf(person: Person): readonly BodyPoint[] {
  const bones = person.bones.map((bone) => ({ shares: sharesOf(bone), fingers: /fingers|tips/u.test(String(bone)), thumb: String(bone).includes('thumb') }));
  return SEEN.flatMap((part) => {
    const of = person.parts[part];
    return [...new Set(of.triangles)].map((index): BodyPoint => {
      const carriedBy = new Map<SegmentId, number>();
      let [fingers, thumb] = [0, 0];
      for (let slot = index * 4; slot < index * 4 + 4; slot += 1) {
        const weight = of.boneWeights[slot] ?? 0;
        const bone = bones[of.boneIds[slot] ?? 0];
        if (weight === 0 || bone === undefined) continue;
        for (const [segment, share] of bone.shares) carriedBy.set(segment, (carriedBy.get(segment) ?? 0) + (share * weight) / 255);
        if (bone.fingers) fingers += weight / 255;
        if (bone.thumb) thumb += weight / 255;
      }
      const bun = part === 'hair' && (of.trim?.[index] ?? 0) >= BUN;
      return { part, of, index, at: vecAt(of.positions, index), normal: vecAt(of.normals, index), carriedBy, fingers, thumb, bun };
    });
  });
}

const known = new WeakMap<Person, readonly BodyPoint[]>();
export function bodyPoints(person: Person): readonly BodyPoint[] {
  const points = known.get(person) ?? pointsOf(person);
  known.set(person, points);
  return points;
}

/** A point the arms carry this much of (0 to 1) is theirs. */
export const ARMS = 0.35;
export const armsShare = ({ carriedBy }: Pick<BodyPoint, 'carriedBy'>): number => [...carriedBy].reduce((sum, [segment, share]) => sum + (/upperArm|forearm|hand/u.test(segment) ? share : 0), 0);

/** The segment that carries most of a point. */
export function mostlyOn({ carriedBy }: BodyPoint): SegmentId {
  let [segment, most]: [SegmentId, number] = ['pelvis', 0];
  for (const [id, share] of carriedBy) if (share > most) [segment, most] = [id, share];
  return segment;
}

/** A limb's segments, each with the one that follows it. */
const NEXT = {
  'left.thigh': 'left.shank',
  'left.shank': 'left.foot',
  'left.upperArm': 'left.forearm',
  'left.forearm': 'left.hand',
  'left.hand': 'left.fingers',
  'right.thigh': 'right.shank',
  'right.shank': 'right.foot',
  'right.upperArm': 'right.forearm',
  'right.forearm': 'right.hand',
  'right.hand': 'right.fingers',
} as const satisfies Partial<Record<SegmentId, SegmentId>>;
export type LongSegment = keyof typeof NEXT;
export const isLong = (segment: SegmentId): segment is LongSegment => segment in NEXT;

/** Where a segment's own joint was, and how it was turned, as the body was modelled. */
export function restOf(person: Person, segment: SegmentId) {
  const rest = person.rest.get(segment);
  if (rest === undefined) throw new Error(`${segment} is not a segment of the body.`);
  return rest;
}

/** From a segment's joint to the next one, as the body was modelled. */
export const lengthwise = (person: Person, segment: LongSegment): Vec => subtract(restOf(person, NEXT[segment]).at, restOf(person, segment).at);

/** How far along a segment a point is: 0 at its own joint, 1 at the next. */
export function along(person: Person, segment: LongSegment, point: Vec): number {
  const way = lengthwise(person, segment);
  return dot(subtract(point, restOf(person, segment).at), way) / dot(way, way);
}
