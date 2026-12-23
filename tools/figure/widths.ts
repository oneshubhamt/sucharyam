/** How thick limbs are: rings of points round them, and how wide a ring is. */

import type { Person } from '../../source/core/motion/person.ts';
import { add, cross, dot, mixVec, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import { along, bodyPoints, lengthwise, mostlyOn, type BodyPoint, type LongSegment } from './body-points.ts';

/** A point of the surface where a limb is cut across: on the edge between two of the body's own points, this far (0 to 1) along it. */
interface Cut {
  readonly from: BodyPoint;
  readonly to: BodyPoint;
  readonly part: number;
}
/** An edge of a limb's surface, and how far along the limb its ends are. */
interface Edge {
  readonly from: BodyPoint;
  readonly to: BodyPoint;
  readonly near: number;
  readonly far: number;
}
const known = new WeakMap<Person, Map<LongSegment, readonly Edge[]>>();
/** Every edge of one limb's surface, once. The shirt hangs loose, and is not counted. */
function edgesOf(person: Person, segment: LongSegment): readonly Edge[] {
  const limbs = known.get(person) ?? new Map<LongSegment, readonly Edge[]>();
  known.set(person, limbs);
  const found =
    limbs.get(segment) ??
    [person.parts.skin, person.parts.trousers].flatMap((part) => {
      const points = new Map(bodyPoints(person).filter(({ of }) => of === part).map((point) => [point.index, { point, on: mostlyOn(point) === segment, at: along(person, segment, point.at) }]));
      return Array.from(part.triangles).flatMap((index, at, corners): readonly Edge[] => {
        const [from, to] = [points.get(index), points.get(corners[at % 3 === 2 ? at - 2 : at + 1] ?? index)];
        // Its other triangle has the same edge the other way round.
        if (from === undefined || to === undefined || from.point.index > to.point.index || !(from.on || to.on)) return [];
        return [{ from: from.point, to: to.point, near: from.at, far: to.at }];
      });
    });
  limbs.set(segment, found);
  return found;
}

/** The ring where a limb is cut across this far along it: 0 at its joint, 1 at the next. However few points a body has there, the ring is whole. */
export const ringAt = (person: Person, segment: LongSegment, part: number): readonly Cut[] =>
  edgesOf(person, segment).flatMap(({ from, to, near, far }) => (near < part === far < part ? [] : [{ from, to, part: (part - near) / (far - near) }]));
/** Where a ring's points are, given where the body's are. */
export const ringWhere = (ring: readonly Cut[], where: (point: BodyPoint) => Vec): readonly Vec[] => ring.map(({ from, to, part }) => mixVec(where(from), where(to), part));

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
  widthsOf(ringWhere(ringAt(person, segment, part), ({ at }) => at), lengthwise(person, segment));
