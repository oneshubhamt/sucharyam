/**
 * The people the figure shows (PLAN §10): what a person's file holds, and the parts their body moves by.
 * The shapes themselves are in `content/figure/`: `people.ts` says where each column of numbers is in the
 * binary file beside it. Lengths are centimetres, in the pose the body was modelled in, arms half raised.
 */

import type { Side } from './figure.ts';

export const PERSON_IDS = ['female', 'male', 'female-older', 'male-older'] as const;
export type PersonId = (typeof PERSON_IDS)[number];

/** The two ways to show a person: clothed, or as muscles, tendons and bone. */
export const FIGURE_LOOKS = ['simple', 'detailed'] as const;
export type FigureLook = (typeof FIGURE_LOOKS)[number];

export type MiddleSegment = 'pelvis' | 'waist' | 'chest' | 'neck' | 'head';
export type LimbSegment =
  | 'thigh'
  | 'shank'
  | 'foot'
  | 'toes'
  | 'clavicle'
  | 'upperArm'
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
  readonly map?: Column;
  /** Normals smoothed for shading, where the surface's own are too busy. */
  readonly shading?: Column;
  /** How far inside a garment's edge a point is; for hair, which strand. */
  readonly trim?: Column;
  /** How far inside the top and shorts of the detailed look a point is, less than nothing outside them. */
  readonly worn?: Column;
  /** For each muscle, how much of it lies beneath a point of the cloth. */
  readonly beneath?: Readonly<Record<string, Column>>;
}

export const PART_IDS = ['skin', 'eyes', 'shirt', 'trousers', 'hair', 'body'] as const;
export type PartId = (typeof PART_IDS)[number];

export interface PersonShape {
  readonly joints: Readonly<Record<ModelJoint, Point>>;
  /** Where the face's picture lies: left, bottom, width, height, and how far forward it starts. */
  readonly face: readonly [number, number, number, number, number];
  /** Where the ear is drawn: height, depth, half height, half width, lean, and how far out it starts. */
  readonly ear: readonly [number, number, number, number, number, number];
  /** Where the hair is parted, from the middle. */
  readonly parting: number;
  readonly waist: number;
  readonly parts: Readonly<Partial<Record<PartId, PackedPart>>>;
  /** The parts in the second file, fetched only for the detailed look. */
  readonly detail: Readonly<Partial<Record<PartId, PackedPart>>>;
}

/** One drawn structure of the detailed look's map: the map names each by its place in the list. */
export interface MapPart {
  readonly id: string;
  /** The muscle it lights with, or null. */
  readonly muscle: string | null;
  readonly kind: 'muscle' | 'tendon' | 'fascia' | 'bone' | 'plain' | 'hair';
}
