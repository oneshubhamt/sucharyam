/**
 * The furniture's shapes (`domain/figure-showing.ts`) as smooth surfaces. Every edge is rounded, so an
 * outline runs unbroken round it.
 */

import type { Shape } from '../../domain/figure-showing.ts';
import type { Mesh } from './person.ts';
import { aboutX, add, apply, clamp, cross, length, mix, mixVec, reversed, scale, subtract, unit, type Vec } from './space.ts';

/** A surface while it is being made. */
export interface Building {
  readonly positions: number[];
  readonly normals: number[];
  readonly triangles: number[];
}
export const building = (): Building => ({ positions: [], normals: [], triangles: [] });
export const finished = ({ positions, normals, triangles }: Building): Mesh => ({
  positions: new Float32Array(positions),
  normals: new Float32Array(normals),
  triangles: new Uint32Array(triangles),
});
const count = (made: Building): number => made.positions.length / 3;
export function point(made: Building, at: Vec, normal: Vec): void {
  made.positions.push(...at);
  made.normals.push(...normal);
}
/** Joins a sheet of points, `wide` to a row, into triangles. */
export function sheet(made: Building, start: number, wide: number, rows: number, flipped = false): void {
  for (let row = 0; row + 1 < rows; row += 1) {
    for (let column = 0; column + 1 < wide; column += 1) {
      const at = start + row * wide + column;
      const [a, b, c, d] = [at, at + 1, at + wide + 1, at + wide];
      made.triangles.push(...(flipped ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
    }
  }
}

/** Points across a rounded edge. */
const EDGE = 3;

function box(at: Vec, size: Vec, round: number): Mesh {
  const made = building();
  const half = scale(size, 0.5);
  const radius = Math.min(round, ...half) * 0.999;
  const cuts = (side: number): readonly number[] => {
    const outer = Array.from({ length: EDGE + 1 }, (_, i) => -side + radius * (1 - Math.tan(((1 - i / EDGE) * Math.PI) / 4)));
    return [...outer, ...reversed(outer.map((cut) => -cut))];
  };
  const inner = (value: number, side: number): number => clamp(value, radius - side, side - radius);
  for (const across of [0, 1, 2] as const) {
    const along = ([1, 2, 0] as const)[across];
    const upward = ([2, 0, 1] as const)[across];
    for (const way of [-1, 1]) {
      const start = count(made);
      const wide = cuts(half[along]);
      const rows = cuts(half[upward]);
      for (const v of rows) {
        for (const u of wide) {
          const flat = [0, 0, 0] as [number, number, number];
          flat[across] = way * half[across];
          flat[along] = u * way;
          flat[upward] = v;
          const core: Vec = [inner(flat[0], half[0]), inner(flat[1], half[1]), inner(flat[2], half[2])];
          const normal = unit(subtract(flat, core));
          point(made, add(at, add(core, scale(normal, radius))), normal);
        }
      }
      sheet(made, start, wide.length, rows.length);
    }
  }
  return finished(made);
}

const eachPoint = (list: Float32Array, to: (point: Vec) => Vec): Float32Array =>
  new Float32Array(Array.from({ length: list.length / 3 }, (_, index) => to([list[index * 3] ?? 0, list[index * 3 + 1] ?? 0, list[index * 3 + 2] ?? 0])).flat());

/** The same, turned about its middle so that its front goes down by so many degrees, and moved to its place. */
function tipped({ positions, normals, triangles }: Mesh, at: Vec, by: number): Mesh {
  const turn = aboutX(by);
  return { positions: eachPoint(positions, (from) => add(at, apply(turn, from))), normals: eachPoint(normals, (from) => apply(turn, from)), triangles };
}

/** A tube along a line, its radius given at each point: small ones at its ends close it. */
function tube(line: readonly (readonly [Vec, number])[], around: number): Mesh {
  const made = building();
  const at = (index: number): readonly [Vec, number] => line[clamp(index, 0, line.length - 1)] ?? [[0, 0, 0], 0];
  for (const [index, [middle, radius]] of line.entries()) {
    const [before, wasRadius] = at(index - 1);
    const [after, nextRadius] = at(index + 1);
    const way = unit(subtract(after, before));
    const x = unit(cross(Math.abs(way[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], way));
    const y = cross(way, x);
    const slope = (nextRadius - wasRadius) / (length(subtract(after, before)) || 1);
    for (let step = 0; step <= around; step += 1) {
      const turn = (step / around) * 2 * Math.PI;
      const out = add(scale(x, Math.cos(turn)), scale(y, Math.sin(turn)));
      point(made, add(middle, scale(out, radius)), unit(subtract(out, scale(way, slope))));
    }
  }
  sheet(made, 0, around + 1, line.length);
  return finished(made);
}

/** A rod's roundness: how far along its rounded end, and how much of its radius it has there. */
const ROUNDED = [
  [0, 0.02],
  [0.12, 0.5],
  [0.5, 0.86],
  [1, 1],
] as const;

function rod(from: Vec, to: Vec, radius: number, end: number): Mesh {
  const part = Math.min(0.4, (Math.min(radius, end) * 0.5) / length(subtract(to, from)));
  const ends = [...ROUNDED.map(([along, much]) => [along * part, much] as const), ...reversed(ROUNDED.map(([along, much]) => [1 - along * part, much] as const))];
  return tube(ends.map(([along, much]) => [mixVec(from, to, along), mix(radius, end, along) * much]), 14);
}

const PILLOW_FINE = 28;
const plump = (u: number): number => Math.sqrt(Math.max(0, 1 - u ** 4));

function pillow(at: Vec, half: Vec, [dentX, dentZ, deep, wide]: readonly [number, number, number, number]): Mesh {
  const made = building();
  const n = PILLOW_FINE;
  const row = n + 1;
  const curve = (i: number): number => Math.sin((i / n - 0.5) * Math.PI);
  for (const side of [1, -1]) {
    for (let j = 0; j <= n; j += 1) {
      for (let i = 0; i <= n; i += 1) {
        const [u, v] = [curve(i), curve(j)];
        // Its sides draw in between the corners.
        const x = u * half[0] * (1 - 0.03 * (1 - v * v) - 0.07 * v ** 8);
        const z = v * half[2] * (1 - 0.04 * (1 - u * u) - 0.09 * u ** 8);
        const dent = side > 0 ? deep * Math.exp(-(((x + at[0] - dentX) / wide) ** 2 + ((z + at[2] - dentZ) / wide) ** 2)) : 0;
        point(made, add(at, [x, (side * half[1] * (side > 0 ? 1 : 0.98) - dent) * plump(u) * plump(v), z]), [0, 0, 0]);
      }
    }
  }
  sheet(made, 0, row, row, true);
  sheet(made, row * row, row, row);
  return smoothed(made, at, (index) => {
    const [i, j] = [index % row, Math.floor(index / row) % row];
    const edge = i === 0 || j === 0 || i === n || j === n;
    return edge ? (index + row * row) % (2 * row * row) : null;
  });
}

/** Works out the normals from the triangles. A point with a `twin` in the same place shares its normal with it; where the two cancel, at a corner, it faces away from the `middle`. */
export function smoothed({ positions, triangles }: Building, middle: Vec, twin: (index: number) => number | null): Mesh {
  const at = (index: number): Vec => [positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, positions[index * 3 + 2] ?? 0];
  const sums = Array.from({ length: positions.length / 3 }, (): Vec => [0, 0, 0]);
  for (let i = 0; i < triangles.length; i += 3) {
    const [a = 0, b = 0, c = 0] = triangles.slice(i, i + 3);
    const normal = cross(subtract(at(b), at(a)), subtract(at(c), at(a)));
    for (const corner of [a, b, c]) sums[corner] = add(sums[corner] ?? [0, 0, 0], normal);
  }
  const normals = sums.flatMap((sum, index) => {
    const other = twin(index);
    const both = other === null ? sum : add(sum, sums[other] ?? [0, 0, 0]);
    return unit(length(both) < 1e-6 ? subtract(at(index), middle) : both);
  });
  return finished({ positions, normals, triangles });
}

function seam(at: Vec, half: Vec): Mesh {
  const steps = 96;
  const line = Array.from({ length: steps + 1 }, (_, i): readonly [Vec, number] => {
    const turn = (i / steps) * 2 * Math.PI;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    // A square with well-rounded corners.
    const out = (Math.abs(c) ** 9 + Math.abs(s) ** 9) ** (-1 / 9);
    const u = clamp(c * out, -1, 1) * 0.86;
    const v = clamp(s * out, -1, 1) * 0.81;
    const up = half[1] * plump(u) * plump(v);
    return [add(at, [u * half[0] * 0.98, up + 0.05, v * half[2] * 0.97]), 0.13];
  });
  return tube(line, 5);
}

/** Along a rolled towel, and how much of its radius it has there. */
const ROLL = [
  [-1, 0.02],
  [-0.995, 0.86],
  [-0.97, 0.97],
  [-0.93, 1],
  [0, 1],
  [0.93, 1],
  [0.97, 0.97],
  [0.995, 0.86],
  [1, 0.02],
] as const;

const roll = (at: Vec, half: number, radius: number): Mesh => tube(ROLL.map(([along, much]) => [add(at, [along * half, 0, 0]), radius * much]), 24);

function spiral(at: Vec, half: number, radius: number, end: -1 | 1): Mesh {
  const line = Array.from({ length: 61 }, (_, i): readonly [Vec, number] => {
    const turn = (i / 60) * 2.6 * 2 * Math.PI;
    const out = radius * (0.12 + (0.76 * i) / 60);
    return [add(at, [end * (half + 0.12), out * Math.cos(turn), out * Math.sin(turn) * end]), 0.22];
  });
  return tube(line, 5);
}

export function meshOf(shape: Shape): Mesh {
  if (shape.is === 'box') return shape.tipped === undefined ? box(shape.at, shape.size, shape.round) : tipped(box([0, 0, 0], shape.size, shape.round), shape.at, shape.tipped);
  if (shape.is === 'rod') return rod(shape.from, shape.to, shape.radius, shape.end);
  if (shape.is === 'pillow') return pillow(shape.at, shape.half, shape.dent);
  if (shape.is === 'seam') return seam(shape.at, shape.half);
  if (shape.is === 'roll') return roll(shape.at, shape.half, shape.radius);
  return spiral(shape.at, shape.half, shape.radius, shape.end);
}
