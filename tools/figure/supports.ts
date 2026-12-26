/** What holds a body, and how far its parts are from it. */

import type { SupportId } from '../../content/movements/movement.ts';
import type { Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';

/** Something that holds the body: how high its top is at a point (x, z), or null where it is not. */
export type Surface = (x: number, z: number) => number | null;

export const level = (height: number): Surface => () => height;

/** How far the lowest of these points is above the surface; less than nothing below it. */
export function clearance(points: readonly Vec[], surface: Surface): number {
  let least = Infinity;
  for (const [x, y, z] of points) {
    const top = surface(x, z);
    if (top !== null) least = Math.min(least, y - top);
  }
  return least;
}

/** How near (cm), seen from above, a point has to be to one below it to rest on it. */
const NEAR = 2.5;
/** A surface known only by points of it: as high as the highest close by. */
export const over = (points: readonly Vec[]): Surface => (x, z) => {
  let highest = -Infinity;
  for (const [px, y, pz] of points) if (y > highest && (px - x) ** 2 + (pz - z) ** 2 < NEAR ** 2) highest = y;
  return highest === -Infinity ? null : highest;
};

export interface Support {
  readonly top: Surface;
  /** Of a wall, which has no top to rest on: how far forward it is (z). */
  readonly wall?: number;
  /** That wall is behind the person. */
  readonly behind?: true;
  /** Where each hand goes, on something made to be held. */
  readonly handAt?: (side: Side) => Vec;
  /** Of what is stood on: how far ahead of the place on the floor a foot stands on it. */
  readonly ahead?: number;
  /** A bar to hold: where each hand is on it, which way it goes, and how thick it is (its radius). */
  readonly bar?: { readonly at: (side: Side) => Vec; readonly way: Vec; readonly radius: number };
  /** How many degrees it slopes down forward there. */
  readonly slope?: number;
  /** Round, as a thigh is: fingers bend until they lie on it. */
  readonly round?: true;
}
/** How far the nearest of these points is from what holds them; less than nothing inside it. */
export const gapFrom = ({ top, wall, behind }: Support, points: readonly Vec[]): number => (wall === undefined ? clearance(points, top) : Math.min(...points.map(([, , z]) => (behind === true ? z - wall : wall - z))));
export type Supports = Readonly<Partial<Record<SupportId, Support>>>;

export function supportOf(supports: Supports, id: SupportId): Support {
  const support = supports[id];
  if (support === undefined) throw new Error(`There is no ${id} here.`);
  return support;
}
