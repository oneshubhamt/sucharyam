/**
 * A strap or a band as it is at any moment (`domain/figure-showing.ts`): a flat strip from place to place, each of
 * which goes with the part of the body it lies on or is held in. Its shape is made once, a ring of points for each
 * place, and every ring then moves as a bone does.
 */

import type { Strap } from '../../domain/figure-showing.ts';
import type { Side } from '../../domain/figure.ts';
import { building, finished, point, sheet } from './furniture.ts';
import { shoulderShift, type Mesh, type Person } from './person.ts';
import type { Frame } from './skeleton.ts';
import { LEVEL, NONE, add, apply, cross, dot, length, scale, subtract, unit, type Turn, type Vec } from './space.ts';

/** Points round the strip, and half its thickness in centimetres. */
const ROUND = 12;
const HALF_THICK = 0.22;
/** A band that is pulled gets narrower, but no narrower than this. */
const NARROWEST = 0.6;

/** Where a part of the body that a strap goes with is, and how it is turned; what goes with none stays in the room. */
export function carrierAt(person: Person, frame: Frame, on: Strap['points'][number]['on']): { readonly at: Vec; readonly turn: Turn } {
  if (on === undefined) return { at: NONE, turn: LEVEL };
  const side: Side = on.startsWith('left') ? 'left' : 'right';
  const { at: leg, turn } = frame.legs[side];
  if (on.endsWith('thigh')) return { at: leg.hip, turn: turn.thigh };
  if (on.endsWith('shank')) return { at: leg.knee, turn: turn.shank };
  if (on.endsWith('foot')) return { at: leg.ankle, turn: turn.foot };
  const arm = frame.arms[side];
  return { at: add(arm.at.wrist, shoulderShift(person, frame, side)), turn: arm.turn.hand };
}

/** Where each of its places is. */
export const strapWhere = (person: Person, frame: Frame, { points }: Pick<Strap, 'points'>): readonly Vec[] =>
  points.map(({ on, at }) => {
    const carrier = carrierAt(person, frame, on);
    return add(carrier.at, apply(carrier.turn, at));
  });

/** Where it runs free, from a place that goes with one thing to a place that goes with another: the number of the place it runs to. */
export const freeRuns = ({ points }: Pick<Strap, 'points'>): readonly number[] => points.flatMap(({ on }, index) => (index > 0 && points[index - 1]?.on !== on ? [index] : []));

export const longOf = (line: readonly Vec[]): number => line.reduce((sum, at, index) => sum + length(subtract(at, line[Math.max(0, index - 1)] ?? at)), 0);

/** Three rows of four numbers a place, as the renderer takes a bone: how the strip is turned there, how wide it is, and where. */
export function strapRows(person: Person, frame: Frame, strap: Strap): Float32Array {
  const where = strapWhere(person, frame, strap);
  const narrower = strap.slack === undefined ? 1 : Math.max(NARROWEST, Math.min(1, Math.sqrt(strap.slack / longOf(where))));
  const rows = new Float32Array(where.length * 12);
  for (const [index, { on, across, wide }] of strap.points.entries()) {
    const at = where[index] ?? NONE;
    const way = unit(subtract(where[index + 1] ?? at, where[index - 1] ?? at));
    const flat = apply(carrierAt(person, frame, on).turn, across);
    const side = unit(subtract(flat, scale(way, dot(flat, way))));
    const up = cross(way, side);
    const half = (wide / 2) * narrower;
    for (const row of [0, 1, 2] as const) rows.set([side[row] * half, up[row], way[row], at[row]], index * 12 + row * 4);
  }
  return rows;
}

/** The strip's shape, to be moved ring by ring: each is a flat oval, one centimetre to each side until its place says how wide it is. */
export function strapMesh(places: number): Mesh & { readonly boneIds: Uint8Array; readonly boneWeights: Uint8Array } {
  const made = building();
  for (let place = 0; place < places; place += 1) {
    for (let step = 0; step <= ROUND; step += 1) {
      const turn = (step / ROUND) * 2 * Math.PI;
      const [x, y] = [Math.cos(turn), Math.sin(turn)];
      point(made, [x, y * HALF_THICK, 0], unit([x * HALF_THICK, y, 0]));
    }
  }
  sheet(made, 0, ROUND + 1, places);
  // Both ends are closed, flat.
  for (const [place, way] of [[0, 1], [places - 1, -1]] as const) {
    const start = place * (ROUND + 1);
    for (let step = 1; step + 1 < ROUND; step += 1) made.triangles.push(start, ...(way === 1 ? [start + step, start + step + 1] : [start + step + 1, start + step]));
  }
  const points = places * (ROUND + 1);
  return {
    ...finished(made),
    boneIds: new Uint8Array(Array.from({ length: points }, (_, index) => [Math.floor(index / (ROUND + 1)), 0, 0, 0]).flat()),
    boneWeights: new Uint8Array(Array.from({ length: points }, () => [255, 0, 0, 0]).flat()),
  };
}
