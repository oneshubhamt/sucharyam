/** Points, directions and rotations in the figure's space (`domain/figure.ts`). */

export type Vec = readonly [number, number, number];
/** A rotation, by its rows. */
export type Turn = readonly [Vec, Vec, Vec];

export const NONE: Vec = [0, 0, 0];
export const LEVEL: Turn = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export const radians = (degrees: number): number => (degrees * Math.PI) / 180;
export const degrees = (value: number): number => (value * 180) / Math.PI;
export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A list from its end to its start. */
export const reversed = <T>(list: readonly T[]): readonly T[] => list.flatMap((_, index) => list.slice(list.length - 1 - index, list.length - index));

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const subtract = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, by: number): Vec => [a[0] * by, a[1] * by, a[2] * by];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: Vec): number => Math.hypot(a[0], a[1], a[2]);
export const mixVec = (a: Vec, b: Vec, t: number): Vec => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function unit(a: Vec): Vec {
  const size = length(a);
  return size === 0 ? a : scale(a, 1 / size);
}

/** The directions the rotated body's own axes point: its left, up and forward. */
export const axis = (turn: Turn, which: 0 | 1 | 2): Vec => [turn[0][which], turn[1][which], turn[2][which]];

export const apply = (turn: Turn, point: Vec): Vec => [dot(turn[0], point), dot(turn[1], point), dot(turn[2], point)];
export const back = (turn: Turn): Turn => [axis(turn, 0), axis(turn, 1), axis(turn, 2)];

/** The rotation `b`, then `a`. */
export function compose(a: Turn, b: Turn): Turn {
  const columns = back(b);
  const row = (of: Vec): Vec => [dot(of, columns[0]), dot(of, columns[1]), dot(of, columns[2])];
  return [row(a[0]), row(a[1]), row(a[2])];
}

/** A rotation about a direction, by the right-hand rule. */
export function about(direction: Vec, angle: number): Turn {
  const [x, y, z] = direction;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = 1 - c;
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ];
}

export const aboutX = (angle: number): Turn => about([1, 0, 0], radians(angle));
export const aboutY = (angle: number): Turn => about([0, 1, 0], radians(angle));
export const aboutZ = (angle: number): Turn => about([0, 0, 1], radians(angle));

/** The smallest rotation that carries direction `from` onto direction `to`. */
export function carry(from: Vec, to: Vec): Turn {
  const a = unit(from);
  const b = unit(to);
  const across = cross(a, b);
  const sine = length(across);
  if (sine < 1e-9) return LEVEL;
  return about(scale(across, 1 / sine), Math.atan2(sine, dot(a, b)));
}

/** Part of the way (`t`, 0 to 1) from one rotation to another. */
export function between(from: Turn, to: Turn, t: number): Turn {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const step = compose(to, back(from));
  const angle = Math.acos(clamp((step[0][0] + step[1][1] + step[2][2] - 1) / 2, -1, 1));
  const direction: Vec = [step[2][1] - step[1][2], step[0][2] - step[2][0], step[1][0] - step[0][1]];
  if (angle < 1e-6 || length(direction) < 1e-9) return from;
  return compose(about(unit(direction), angle * t), from);
}
