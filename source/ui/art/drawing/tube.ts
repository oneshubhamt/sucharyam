/**
 * The geometry of the simple drawing: pure numbers in, outlines out. A part of the body is a tube along
 * its bones, an oval at each station: `wide` to either side, `front` and `back` by themselves. From any
 * view its outline is where the ovals turn away, and an area on its surface (a muscle, a sleeve, the
 * shade) is the part of it that faces the viewer.
 *
 * Angles round a tube: 0 on the outer side of a limb (the figure's left, on the trunk), 90 in front,
 * 180 on the inner side, -90 behind.
 */

import type { Eye } from '../../../core/motion/camera.ts';
import { add, axis, between, dot, length, mix, reversed, scale, subtract, type Turn, type Vec } from '../../../core/motion/space.ts';

/** An oval at `at`: 0 is the start of the first bone, 1 its end and the start of the second, and so on. */
export type Section = readonly [at: number, wide: number, front: number, back: number];

export interface Bone {
  readonly from: Vec;
  readonly to: Vec;
  readonly turn: Turn;
}

export interface Station {
  readonly at: number;
  readonly centre: Point;
  /** The oval's two axes on the picture, and how far each points toward the viewer. */
  readonly side: Point;
  readonly ahead: Point;
  readonly wide: number;
  readonly front: number;
  readonly back: number;
}

/** A place on the picture: right, down, and toward the viewer. */
export type Point = readonly [x: number, y: number, near: number];
export type Outline = readonly (readonly [number, number])[];

export const project = (eye: Eye, at: Vec): Point => [dot(at, eye.right), -dot(at, eye.top), dot(at, eye.toward)];

/** The ovals between the written ones, each measure following a smooth curve that never overshoots. */
export function fill(sections: readonly Section[], step: number): readonly Section[] {
  const filled: Section[] = [];
  const slope = (index: number, field: 1 | 2 | 3): number => {
    const [a, b, c] = [sections[index - 1], sections[index], sections[index + 1]];
    if (a === undefined || b === undefined || c === undefined) return 0;
    const before = (b[field] - a[field]) / (b[0] - a[0]);
    const after = (c[field] - b[field]) / (c[0] - b[0]);
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  sections.forEach((from, index) => {
    const to = sections[index + 1];
    if (to === undefined) {
      filled.push(from);
      return;
    }
    const span = to[0] - from[0];
    const pieces = Math.max(1, Math.ceil(span / step));
    for (let piece = 0; piece < pieces; piece += 1) {
      const t = piece / pieces;
      const at = (field: 1 | 2 | 3): number =>
        (1 + 2 * t) * (1 - t) * (1 - t) * from[field] +
        t * (1 - t) * (1 - t) * span * slope(index, field) +
        t * t * (3 - 2 * t) * to[field] +
        t * t * (t - 1) * span * slope(index + 1, field);
      filled.push([from[0] + span * t, at(1), at(2), at(3)]);
    }
  });
  return filled;
}

/** Where a point along the bones is, and how the body is turned there; round a joint both change gradually. */
function along(bones: readonly Bone[], at: number, round: number): { centre: Vec; turn: Turn } {
  const index = Math.min(bones.length - 1, Math.max(0, Math.floor(at)));
  const bone = bones[index];
  if (bone === undefined) throw new Error('A tube needs a bone.');
  const line = subtract(bone.to, bone.from);
  const size = length(line);
  const far = (at - index) * size;
  const near = far < round ? index - 1 : size - far < round ? index : -1;
  const [first, second] = [bones[near], bones[near + 1]];
  if (near < 0 || first === undefined || second === undefined) return { centre: add(bone.from, scale(line, at - index)), turn: bone.turn };
  const t = 0.5 + (near === index ? far - size : far) / (2 * round);
  const inward = subtract(first.from, first.to);
  const onward = subtract(second.to, second.from);
  const before = scale(inward, (round * (1 - t) * (1 - t)) / length(inward));
  const after = scale(onward, (round * t * t) / length(onward));
  return { centre: add(second.from, add(before, after)), turn: between(first.turn, second.turn, t) };
}

export interface TubeShape {
  readonly sections: readonly Section[];
  /** How far from a joint, in centimetres, the bend begins. */
  readonly round: number;
}

/** The tube's ovals as the eye sees them. `outer` is 1 where the outer side is the figure's left, else -1. */
export function stationsOf(shape: TubeShape, bones: readonly Bone[], eye: Eye, outer: 1 | -1): readonly Station[] {
  return shape.sections.map(([at, wide, front, behind]) => {
    const { centre, turn } = along(bones, at, shape.round);
    return {
      at,
      centre: project(eye, centre),
      side: project(eye, scale(axis(turn, 0), outer)),
      ahead: project(eye, axis(turn, 2)),
      wide,
      front,
      back: behind,
    };
  });
}

const across = (point: Point, x: number, y: number): number => point[0] * x + point[1] * y;

/** The angle round an oval whose surface faces a direction, given how the oval's axes meet that direction. */
function facing(station: Station, side: number, ahead: number): number {
  return Math.atan2((ahead > 0 ? station.front : station.back) * ahead, station.wide * side);
}

/** The point on the oval at an angle. */
function onOval(station: Station, angle: number): readonly [number, number] {
  const side = Math.cos(angle) * station.wide;
  const ahead = Math.sin(angle) * (Math.sin(angle) > 0 ? station.front : station.back);
  return [station.centre[0] + side * station.side[0] + ahead * station.ahead[0], station.centre[1] + side * station.side[1] + ahead * station.ahead[1]];
}

/** The direction across the tube on the picture at each station. */
function normals(stations: readonly Station[]): readonly (readonly [number, number])[] {
  let last: readonly [number, number] = [1, 0];
  return stations.map((station, index) => {
    const before = (stations[index - 1] ?? station).centre;
    const after = (stations[index + 1] ?? station).centre;
    const [x, y] = [after[0] - before[0], after[1] - before[1]];
    const size = Math.hypot(x, y);
    if (size > 0.05) last = [-y / size, x / size];
    return last;
  });
}

/** The two edges of a tube, start to end. */
export function edgesOf(stations: readonly Station[]): readonly [Outline, Outline] {
  const directions = normals(stations);
  const edge = (sign: 1 | -1): Outline =>
    stations.map((station, index) => {
      const [x, y] = directions[index] ?? [1, 0];
      return onOval(station, facing(station, sign * across(station.side, x, y), sign * across(station.ahead, x, y)));
    });
  return [edge(1), edge(-1)];
}

/** A tube's outline as a path: its two edges, and across each end the curve of the oval there; `open` leaves the start undrawn. */
export function tubePath(stations: readonly Station[], open = false): string {
  const [one, other] = edgesOf(stations);
  const [first, last] = [stations[0], stations.at(-1)];
  if (first === undefined || last === undefined) return '';
  const end = (station: Station, from: readonly [number, number] | undefined, to: readonly [number, number] | undefined): string => {
    if (from === undefined || to === undefined) return '';
    const [x, y] = onOval(station, facing(station, station.side[2], station.ahead[2]));
    return `Q${text(2 * x - (from[0] + to[0]) / 2)} ${text(2 * y - (from[1] + to[1]) / 2)} ${text(to[0])} ${text(to[1])}`;
  };
  const back = pathOf(reversed(other), false).replace(/^M[^c]*/u, '');
  return `${pathOf(one, false)}${end(last, one.at(-1), other.at(-1))}${back}${open ? '' : `${end(first, other[0], one[0])}Z`}`;
}

/** The smooth outline round a whole tube, however it points: for a foot, which is often seen end on. */
export function wrapped(stations: readonly Station[]): Outline {
  const turns = [0, 1, 2, 3, 4, 5, 6, 7].map((step) => (step * Math.PI) / 4);
  const hull = hullOf(stations.flatMap((station) => turns.map((angle) => onOval(station, angle))));
  return hull.filter((point, index) => {
    const before = hull.at(index - 1) ?? point;
    return Math.hypot(point[0] - before[0], point[1] - before[1]) > 0.7;
  });
}

/** The oval at any place along the tube, between the two nearest. */
export function stationAt(stations: readonly Station[], at: number): Station {
  const index = Math.max(1, stations.findIndex((station) => station.at >= at));
  const [a, b] = [stations[index - 1], stations[index]];
  if (a === undefined || b === undefined) throw new Error('A tube needs two ovals.');
  const t = Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at)));
  const point = (from: Point, to: Point): Point => [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)];
  return {
    at,
    centre: point(a.centre, b.centre),
    side: point(a.side, b.side),
    ahead: point(a.ahead, b.ahead),
    wide: mix(a.wide, b.wide, t),
    front: mix(a.front, b.front, t),
    back: mix(a.back, b.back, t),
  };
}

/** An area on a tube's surface: at each place along it, from one angle round the tube to another, in degrees. */
export type Area = readonly (readonly [at: number, from: number, to: number])[];

const TURN = 2 * Math.PI;
const near = (angle: number, to: number): number => angle - TURN * Math.round((angle - to) / TURN);

function areaAt(area: Area, at: number): readonly [number, number] | undefined {
  for (let index = 0; index + 1 < area.length; index += 1) {
    const [a, b] = [area[index], area[index + 1]];
    if (a === undefined || b === undefined || at < a[0] || at > b[0]) continue;
    const t = (at - a[0]) / (b[0] - a[0]);
    return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  return undefined;
}

interface Slice {
  readonly one: readonly [number, number];
  readonly other: readonly [number, number];
}

/**
 * What can be seen of an area, whose range at each station is given in radians: usually one outline, none
 * when it faces away, and two when it reaches round behind and shows at both edges (hair, from in front).
 */
function seen(stations: readonly Station[], range: (station: Station) => readonly [number, number] | undefined): Outline[] {
  const directions = normals(stations);
  const views = stations.map((station, index) => {
    const wanted = range(station);
    if (wanted === undefined) return undefined;
    const [x, y] = directions[index] ?? [1, 0];
    const middle = facing(station, station.side[2], station.ahead[2]);
    const edge = (sign: 1 | -1): number => near(facing(station, sign * across(station.side, x, y), sign * across(station.ahead, x, y)), middle);
    return { station, centre: near((wanted[0] + wanted[1]) / 2, middle), half: (wanted[1] - wanted[0]) / 2, edges: [edge(1), edge(-1)] as const };
  });
  return [-TURN, 0, TURN].flatMap((round) => {
    const outlines: Outline[] = [];
    let run: Slice[] = [];
    const close = (): void => {
      if (run.length > 1) outlines.push([...run.map(({ one }) => one), ...reversed(run.map(({ other }) => other))]);
      run = [];
    };
    for (const view of views) {
      const from = view === undefined ? 0 : Math.max(view.centre + round - view.half, Math.min(...view.edges));
      const to = view === undefined ? 0 : Math.min(view.centre + round + view.half, Math.max(...view.edges));
      if (view === undefined || to <= from) close();
      else run.push({ one: onOval(view.station, from), other: onOval(view.station, to) });
    }
    close();
    return outlines;
  });
}

const toRadians = (value: number): number => (value * Math.PI) / 180;

export function areaOf(stations: readonly Station[], area: Area): Outline[] {
  return seen(stations, ({ at }) => {
    const range = areaAt(area, at);
    return range === undefined ? undefined : [toRadians(range[0]), toRadians(range[1])];
  });
}

/** The side of a tube turned away from the light, which falls on the picture from `light`. */
export function shadeOf(stations: readonly Station[], light: Point): Outline[] {
  return seen(stations, (station) => {
    const away = facing(station, -dot(station.side, light), -dot(station.ahead, light));
    return [away - 1.15, away + 1.15];
  });
}

/** The ends of a tube, rounded: smaller ovals beyond the first and last. `length` is the bone's, in centimetres. */
export function rounded(sections: readonly Section[], start: number, end: number): readonly Section[] {
  const [first, last] = [sections[0], sections.at(-1)];
  if (first === undefined || last === undefined) return sections;
  const cap = ([at, wide, front, behind]: Section, reach: number): readonly Section[] =>
    [0.35, 0.65, 0.87, 0.97, 1].map((t): Section => {
      const size = Math.max(0.02, Math.sqrt(1 - t * t));
      return [at + reach * t, wide * size, front * size, behind * size];
    });
  return [...(start === 0 ? [] : reversed(cap(first, -start))), ...sections, ...(end === 0 ? [] : cap(last, end))];
}

const tenths = (value: number): number => Math.round(value * 10);
const text = (value: number): string => String(tenths(value));

/**
 * A smooth path through an outline's points, in tenths of a centimetre, closed unless said otherwise. Each
 * step is written from the last point, which keeps the text short: a phone reads it sixty times a second.
 */
export function pathOf(outline: Outline, closed = true): string {
  const count = outline.length;
  if (count < 2) return '';
  const at = (index: number): readonly [number, number] => outline[closed ? (index + count) % count : Math.min(count - 1, Math.max(0, index))] ?? [0, 0];
  let [a, b, c] = [at(-1), at(0), at(1)];
  let [x, y] = [tenths(b[0]), tenths(b[1])];
  let path = `M${String(x)} ${String(y)}`;
  for (let index = 0; index < (closed ? count : count - 1); index += 1) {
    const d = at(index + 2);
    const [nextX, nextY] = [tenths(c[0]), tenths(c[1])];
    path += `c${String(tenths(b[0] + (c[0] - a[0]) / 6) - x)} ${String(tenths(b[1] + (c[1] - a[1]) / 6) - y)} ${String(tenths(c[0] - (d[0] - b[0]) / 6) - x)} ${String(tenths(c[1] - (d[1] - b[1]) / 6) - y)} ${String(nextX - x)} ${String(nextY - y)}`;
    [x, y] = [nextX, nextY];
    [a, b, c] = [b, c, d];
  }
  return closed ? `${path}Z` : path;
}

/** One side of the smallest outline round points already in order. */
const halfHull = (from: readonly (readonly [number, number])[]): (readonly [number, number])[] => {
  const kept: (readonly [number, number])[] = [];
  for (const point of from) {
    for (;;) {
      const [a, b] = [kept.at(-2), kept.at(-1)];
      if (a === undefined || b === undefined || (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) break;
      kept.pop();
    }
    kept.push(point);
  }
  return kept.slice(0, -1);
};

/** The smallest outline round some points, straight-sided: a face of a chair, seen from anywhere. */
export function hullOf(points: readonly (readonly [number, number])[]): Outline {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...halfHull(sorted), ...halfHull(reversed(sorted))];
}

export const straightPath = (outline: Outline): string => (outline.length < 3 ? '' : `M${outline.map(([x, y]) => `${text(x)} ${text(y)}`).join('L')}Z`);
