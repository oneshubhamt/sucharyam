/**
 * A pair of closed walking shoes for any of the figure's people, made round their own bare feet: at each height
 * the foot's outline, a little larger, with its toes in one. They move by the same bones as the skin nearest them.
 */

import { SIDES, type Side } from '../../domain/figure.ts';
import { building, point, sheet, smoothed } from './furniture.ts';
import type { BodyPart, Person } from './person.ts';
import { outward } from './skeleton.ts';
import { add, dot, mix, reversed, scale, subtract, unit, type Vec } from './space.ts';

/** How thick (cm) the sole is under the bare foot, and how high up it shows, from the ground. */
export const SOLE = 1.2;
export const SOLE_SHOWS = 2.1;
/** Up a shoe (cm above the bare sole), and how far outside the foot it is there: under it, round the sole, then the upper. */
const RINGS = [
  [-SOLE, 0.05],
  [-SOLE + 0.25, 0.45],
  [0.7, 0.6],
  [1.1, 0.45],
  [2, 0.45],
  [2.9, 0.45],
  [3.8, 0.5],
  [4.8, 0.5],
  [6, 0.5],
  [7.4, 0.45],
] as const;
const AROUND = 40;
/** Skin this high (cm) is still in the shoe. */
const TOP = 9;

type Flat = readonly [across: number, ahead: number];

/** The corners of the tightest band round these points, in order. */
function hullOf(points: readonly Flat[]): readonly Flat[] {
  const sorted = [...points].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
  const half = (list: readonly Flat[]): Flat[] => {
    const line: Flat[] = [];
    for (const next of list) {
      for (let [a, b] = [line.at(-2), line.at(-1)]; a !== undefined && b !== undefined && (b[0] - a[0]) * (next[1] - a[1]) - (b[1] - a[1]) * (next[0] - a[0]) <= 0; [a, b] = [line.at(-2), line.at(-1)]) line.pop();
      line.push(next);
    }
    return line.slice(0, -1);
  };
  return [...half(sorted), ...half(reversed(sorted))];
}

/** A smooth ring of points round these, `out` beyond them. */
function ringRound(points: readonly Flat[], out: number): readonly Flat[] {
  const hull = hullOf(points);
  const spread = (which: 0 | 1): readonly [middle: number, half: number] => {
    const all = hull.map((corner) => corner[which]);
    const [low, high] = [Math.min(...all), Math.max(...all)];
    return [(low + high) / 2, (high - low) / 2];
  };
  const [[x, wide], [z, long]] = [spread(0), spread(1)];
  // Looked at as if it were as wide as it is long, so that the points are spread evenly round a long foot.
  const reach = (turn: number): number => {
    const [dx, dz] = [Math.cos(turn), Math.sin(turn)];
    return Math.min(...hull.map((from, index) => {
      const to = hull[(index + 1) % hull.length] ?? from;
      const [ax, az, bx, bz] = [(from[0] - x) / wide, (from[1] - z) / long, (to[0] - x) / wide, (to[1] - z) / long];
      const across = dx * (bz - az) - dz * (bx - ax);
      const along = (ax * (bz - az) - az * (bx - ax)) / across;
      return across > 1e-9 && along > 0 ? along : Infinity;
    }));
  };
  const reaches = Array.from({ length: AROUND }, (_, step) => reach((step / AROUND) * 2 * Math.PI));
  return reaches.map((_, step) => {
    const at = (by: number): number => reaches[(step + by + AROUND) % AROUND] ?? 1;
    const even = (at(-2) + 2 * at(-1) + 3 * at(0) + 2 * at(1) + at(2)) / 9;
    const turn = (step / AROUND) * 2 * Math.PI;
    return [x + Math.cos(turn) * (even * wide + out), z + Math.sin(turn) * (even * long + out)];
  });
}

export function shoesOf(person: Person): BodyPart {
  const { skin } = person.parts;
  const made = building();
  const [boneIds, boneWeights]: [number[], number[]] = [[], []];
  const footOf = (side: Side): readonly { readonly index: number; readonly at: Vec }[] =>
    Array.from({ length: skin.positions.length / 3 }, (_, index) => ({ index, at: [skin.positions[index * 3] ?? 0, skin.positions[index * 3 + 1] ?? 0, skin.positions[index * 3 + 2] ?? 0] as const })).filter(({ at }) => at[1] < TOP && at[0] * outward(side) > 0);
  const middles: Vec[] = [];
  for (const side of SIDES) {
    const foot = footOf(side);
    const ankle = person.shape.joints[`${side}.ankle`];
    const toe = subtract(person.shape.joints[`${side}.toe`], ankle);
    const ahead = unit([toe[0], 0, toe[2]]);
    const across: Vec = [ahead[2], 0, -ahead[0]];
    const from: Vec = [ankle[0], 0, ankle[2]];
    const flat = foot.map(({ at }) => ({ high: at[1], spot: [dot(subtract(at, from), across), dot(subtract(at, from), ahead)] as const }));
    const start = made.positions.length / 3;
    const placed = (at: Vec): void => {
      point(made, at, [0, 0, 0]);
      let [nearest, least] = [0, Infinity];
      for (const { index, at: bare } of foot) {
        const gap = (bare[0] - at[0]) ** 2 + (bare[1] - at[1]) ** 2 + (bare[2] - at[2]) ** 2;
        if (gap < least) [nearest, least] = [index, gap];
      }
      boneIds.push(...skin.boneIds.subarray(nearest * 4, nearest * 4 + 4));
      boneWeights.push(...skin.boneWeights.subarray(nearest * 4, nearest * 4 + 4));
    };
    for (const [high, out] of RINGS) {
      // All of the foot from here up is inside, so that the toes have room.
      const ring = ringRound(flat.filter((one) => one.high >= Math.max(high, 0) - 0.5).map(({ spot }) => spot), out);
      for (let step = 0; step <= AROUND; step += 1) {
        const [x, z] = ring[step % AROUND] ?? [0, 0];
        // A shoe's toe is lifted a little off the ground.
        const lift = Math.max(0, z / person.body.foot - 0.5) ** 2 * mix(9, 2, Math.min(1, (high + SOLE) / 3));
        placed(add(add(from, [0, high + lift, 0]), add(scale(across, x), scale(ahead, z))));
      }
    }
    sheet(made, start, AROUND + 1, RINGS.length, true);
    // Underneath it is closed by a point in the middle.
    const under = made.positions.length / 3;
    placed(add(add(from, [0, -SOLE, 0]), scale(ahead, person.body.foot * 0.3)));
    for (let step = 0; step < AROUND; step += 1) made.triangles.push(under, start + step, start + step + 1);
    middles.push(add(from, [0, 3, 0]));
  }
  // The first and last points of a ring are in one place.
  const row = AROUND + 1;
  const ofSide = row * RINGS.length + 1;
  const mesh = smoothed(made, middles[0] ?? [0, 0, 0], (index) => {
    const inSide = index % ofSide;
    if (inSide === ofSide - 1) return null;
    return inSide % row === 0 ? index + AROUND : inSide % row === AROUND ? index - AROUND : null;
  });
  return {
    ...mesh,
    boneIds: new Uint8Array(boneIds),
    boneWeights: new Uint8Array(boneWeights),
    trim: new Float32Array(Array.from({ length: mesh.positions.length / 3 }, (_, index) => (mesh.positions[index * 3 + 1] ?? 0) + SOLE)),
  };
}
