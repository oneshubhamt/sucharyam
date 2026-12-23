/** How thick limbs are: rings of points round them, and how wide a ring is. */

import type { Person } from '../../source/core/motion/person.ts';
import { add, cross, dot, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import { along, bodyPoints, isLong, lengthwise, mostlyOn, type BodyPoint, type LongSegment } from './body-points.ts';

interface OnLimb {
  readonly point: BodyPoint;
  readonly segment: LongSegment;
  readonly part: number;
}
const known = new WeakMap<Person, readonly OnLimb[]>();
/** Every point of a limb, and how far along it is. The shirt hangs loose, and is not counted. */
function limbs(person: Person): readonly OnLimb[] {
  const found =
    known.get(person) ??
    bodyPoints(person).flatMap((point) => {
      const segment = mostlyOn(point);
      return isLong(segment) && (point.part === 'skin' || point.part === 'trousers') ? [{ point, segment, part: along(person, segment, point.at) }] : [];
    });
  known.set(person, found);
  return found;
}

/** The points round a limb this far along it: 0 at its joint, 1 at the next. */
export const ringAt = (person: Person, segment: LongSegment, part: number): readonly BodyPoint[] =>
  limbs(person).filter((one) => one.segment === segment && Math.abs(one.part - part) < 0.045).map(({ point }) => point);

/** The narrowest and the widest a ring of points is, looking along the limb. */
export function widthsOf(points: readonly Vec[], limb: Vec): readonly [least: number, most: number] {
  const line = unit(limb);
  const beside: Vec = Math.abs(line[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
  const x = unit(subtract(beside, scale(line, dot(line, beside))));
  const y = cross(line, x);
  const widths = Array.from({ length: 12 }, (_, step) => {
    const angle = (step * Math.PI) / 12;
    const way = add(scale(x, Math.cos(angle)), scale(y, Math.sin(angle)));
    const at = points.map((point) => dot(point, way));
    return Math.max(...at) - Math.min(...at);
  });
  return [Math.min(...widths), Math.max(...widths)];
}

/** How wide a limb is this far along it, as the body was modelled. */
export const widthsAt = (person: Person, segment: LongSegment, part: number): readonly [least: number, most: number] =>
  widthsOf(ringAt(person, segment, part).map(({ at }) => at), lengthwise(person, segment));
