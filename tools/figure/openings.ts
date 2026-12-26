/**
 * No part of the body may be seen to stop. Under the clothes and the hair there is only as much skin as can be seen, so
 * where it ends it has to lie against them, and not come through: then there is no gap to look into, from wherever the
 * figure is turned to.
 */

import type { BodyPart, Person } from '../../source/core/motion/person.ts';
import { add, clamp, cross, dot, length, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import type { PartId } from '../../source/domain/figure-person.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';
import { bodyPoints, mostlyOn, type BodyPoint } from './body-points.ts';
import { inSeconds, type Faults } from './limits.ts';
import { moments, posedAt, type Stage } from './stage.ts';

/** Cloth cut away: a shirt below its hem, one trouser leg below its cuff. */
type Cut = Pick<Showing, 'hem' | 'cuffs'>;

/**
 * Skin lies against what covers it when it is no farther off than the second number (cm), bent or straight. Nearer than the
 * first it shows through: the renderer sets skin, and its outline, less far back than the trousers.
 */
const COVERS = { shirt: [0, 1], trousers: [0.5, 1.2], hair: [0, 1.5] } as const satisfies Partial<Record<PartId, readonly [number, number]>>;
/** The skin is open round the eyes, which lie in it: within this far (cm) of one. */
const ROUND_AN_EYE = 1.5;
/** What covers a point is sought this far (cm) round it, on the body as it was modelled. */
const ROUND_IT = 4;

const placeIn = ({ positions }: BodyPart, index: number): Vec => [positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, positions[index * 3 + 2] ?? 0];
const pointsIn = (part: BodyPart): readonly number[] => [...Array(part.positions.length / 3).keys()];

/** The points round every hole: on edges that only one triangle has, but for those that lead nowhere, where one piece of skin lies on another. */
function edgeOf(part: BodyPart): ReadonlySet<number> {
  // One place can have several points, each lit or coloured in its own way.
  const first = new Map<string, number>();
  const places = pointsIn(part).map((index) => {
    const key = placeIn(part, index).map((value) => Math.round(value * 50)).join(' ');
    const place = first.get(key) ?? index;
    first.set(key, place);
    return place;
  });
  const edges = new Map<string, { readonly ends: readonly [number, number]; readonly count: number }>();
  for (let at = 0; at < part.triangles.length; at += 3) {
    const corners = [0, 1, 2].map((corner) => places[part.triangles[at + corner] ?? 0] ?? 0);
    for (const [index, from] of corners.entries()) {
      const to = corners[(index + 1) % 3] ?? from;
      const key = `${String(Math.min(from, to))} ${String(Math.max(from, to))}`;
      edges.set(key, { ends: [from, to], count: (edges.get(key)?.count ?? 0) + 1 });
    }
  }
  let open = [...edges.values()].flatMap(({ ends, count }) => (count === 1 && ends[0] !== ends[1] ? [ends] : []));
  for (;;) {
    const met = new Map<number, number>();
    for (const point of open.flat()) met.set(point, (met.get(point) ?? 0) + 1);
    const round = open.filter((ends) => ends.every((point) => met.get(point) !== 1));
    if (round.length === open.length) return new Set(met.keys());
    open = round;
  }
}

/** A place where the skin stops, and the triangles of cloth and hair round it. */
interface End {
  readonly point: BodyPoint;
  readonly under: readonly { readonly id: keyof typeof COVERS; readonly corners: readonly [number, number, number] }[];
}

function findEnds(person: Person): readonly End[] {
  const { skin, eyes } = person.parts;
  const eyePlaces = pointsIn(eyes).map((index) => placeIn(eyes, index));
  const edge = edgeOf(skin);
  const covers = (['shirt', 'trousers', 'hair'] as const).flatMap((id) => {
    const part = person.parts[id];
    return Array.from({ length: part.triangles.length / 3 }, (_, triangle) => {
      const [a = 0, b = 0, c = 0] = part.triangles.subarray(triangle * 3, triangle * 3 + 3);
      return { id, corners: [a, b, c] as const, at: placeIn(part, a) };
    });
  });
  return bodyPoints(person)
    .filter(({ part, index, at }) => part === 'skin' && edge.has(index) && !eyePlaces.some((eye) => length(subtract(eye, at)) < ROUND_AN_EYE))
    .map((point) => ({ point, under: covers.filter(({ at }) => length(subtract(at, point.at)) < ROUND_IT) }));
}

const known = new WeakMap<Person, readonly End[]>();
/** Where the skin stops, but for round the eyes. */
function endsOf(person: Person): readonly End[] {
  const ends = known.get(person) ?? findEnds(person);
  known.set(person, ends);
  return ends;
}

/** Whether that cloth is still there, over a place on the standing body. */
const isWorn = (id: keyof typeof COVERS, [x, y]: Vec, { hem, cuffs }: Cut): boolean =>
  id === 'shirt' ? hem === null || y > hem : id === 'hair' || cuffs === undefined || x > 0 !== (cuffs.side === 'left') || y > cuffs.at;

/** How far the origin is from the line between two places. */
function fromLine(a: Vec, b: Vec): number {
  const along = subtract(b, a);
  return length(add(a, scale(along, clamp(-dot(a, along) / dot(along, along), 0, 1))));
}

/** How far the origin is from a triangle. */
function fromTriangle(a: Vec, b: Vec, c: Vec): number {
  const normal = unit(cross(subtract(b, a), subtract(c, a)));
  const sides = [[a, b], [b, c], [c, a]] as const;
  if (sides.every(([one, other]) => dot(cross(one, other), normal) >= 0)) return Math.abs(dot(a, normal));
  return Math.min(...sides.map(([one, other]) => fromLine(one, other)));
}

export function openingFaults(stage: Stage, cut: Cut, count: number): Faults {
  const { parts } = stage.person;
  return moments(stage, count).flatMap((seconds) => {
    const posed = posedAt(stage, seconds);
    return endsOf(stage.person).flatMap(({ point, under }) => {
      const place = posed.point(point.of, point.index);
      const from = (id: PartId, index: number): Vec => subtract(posed.point(parts[id], index), place);
      const off = under.filter(({ id }) => isWorn(id, point.at, cut)).map(({ id, corners: [a, b, c] }) => ({ id, far: fromTriangle(from(id, a), from(id, b), from(id, c)) }));
      const where = `at ${point.at.map((value) => value.toFixed(1)).join(', ')} of the standing body, ${inSeconds(seconds)}`;
      if (off.some(({ id, far }) => far < COVERS[id][0])) return [`the skin of the ${mostlyOn(point)} shows through, ${where}`];
      return off.some(({ id, far }) => far < COVERS[id][1]) ? [] : [`the skin of the ${mostlyOn(point)} stops in the open, ${where}`];
    });
  });
}
