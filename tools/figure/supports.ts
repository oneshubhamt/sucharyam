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

export interface Support {
  readonly top: Surface;
  /** Where each hand goes, on something made to be held. */
  readonly handAt?: (side: Side) => Vec;
}
export type Supports = Readonly<Partial<Record<SupportId, Support>>>;

export function supportOf(supports: Supports, id: SupportId): Support {
  const support = supports[id];
  if (support === undefined) throw new Error(`There is no ${id} here.`);
  return support;
}
