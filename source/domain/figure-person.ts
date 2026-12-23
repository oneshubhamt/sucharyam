/**
 * The people the figure shows (PLAN §10): what a person's file holds, and the parts their body moves by.
 * The shapes themselves are in `content/figure/`: `people.ts` says where each column of numbers is in the
 * binary file beside it. Lengths are centimetres, in the pose the body was modelled in, arms half raised.
 */

import type { Side } from './figure.ts';

export const PERSON_IDS = ['female', 'male', 'female-older', 'male-older'] as const;
export type PersonId = (typeof PERSON_IDS)[number];

export type MiddleSegment = 'pelvis' | 'waist' | 'chest' | 'neck' | 'head';
export type LimbSegment =
  | 'thigh'
  | 'shank'
  | 'foot'
  | 'toes'
  | 'clavicle'
  | 'upperArm'
  /** The upper arm where it does not turn about its own length with the elbow (at the shoulder), and where it half does. */
  | 'upperArmNear'
  | 'upperArmMid'
  | 'forearm'
  /** The forearm where it does not turn with the hand (at the elbow), and where it half does. */
  | 'forearmNear'
  | 'forearmMid'
  | 'hand'
  | 'fingers'
  | 'tips'
  | 'thumb';
export type SegmentId = MiddleSegment | `${Side}.${LimbSegment}`;

/** What moves a point of the body: a segment, or part of the way (0 to 1) from one segment to another, so a deep bend keeps its flesh. */
export type Bone = SegmentId | readonly [from: SegmentId, to: SegmentId, part: number];

export type Point = readonly [number, number, number];

export type SideJoint =
  | 'hip'
  | 'knee'
  | 'ankle'
  | 'toe'
  | 'toes'
  | 'clavicle'
  | 'shoulder'
  | 'elbow'
  | 'wrist'
  | 'knuckles'
  | 'middles'
  | 'thumbBase'
  | 'index'
  | 'little'
  | 'eye';
export type ModelJoint = 'neck' | 'head' | `${Side}.${SideJoint}`;

/**
 * One column of numbers in the file: where it starts (bytes), how many numbers, how each is written, how
 * many belong to one point, and what turns a whole number back into its value (`low + number × step`).
 */
export type Column = readonly [at: number, count: number, kind: 'i1' | 'u1' | 'u2', width: number, low: number, step: number];

export interface PackedPart {
  readonly positions: Column;
  readonly normals: Column;
  readonly boneIds: Column;
  readonly boneWeights: Column;
  readonly triangles: Column;
  /** Normals smoothed for shading, where the surface's own are too busy. */
  readonly shading?: Column;
  /** How far inside a garment's edge a point is; for hair, which strand. */
  readonly trim?: Column;
  /** For hair: how thick it is at a point, thinning to nothing at the hairline. */
  readonly full?: Column;
  /**
   * For each muscle, how far inside its edge a point of the cloth lies: 0 from 4 cm outside, half on the edge,
   * 255 from 4 cm inside. A distance, not a strength: between points up to 3 cm apart only a distance runs
   * evenly, so only from a distance is the edge drawn smooth.
   */
  readonly beneath?: Readonly<Record<string, Column>>;
}

export const PART_IDS = ['skin', 'eyes', 'shirt', 'trousers', 'hair'] as const;
export type PartId = (typeof PART_IDS)[number];

export interface PersonShape {
  readonly joints: Readonly<Record<ModelJoint, Point>>;
  /** Where the face's picture lies: left, bottom, width, height, and how far forward it starts. */
  readonly face: readonly [number, number, number, number, number];
  /** Where the ear is drawn: height, depth, half height, half width, lean, and how far out it starts. */
  readonly ear: readonly [number, number, number, number, number, number];
  /** Where the hair is parted, from the middle. */
  readonly parting: number;
  readonly parts: Readonly<Record<PartId, PackedPart>>;
}
