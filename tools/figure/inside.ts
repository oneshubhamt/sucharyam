/** Which points are inside a surface that may have holes in it: a neck, a hem, a sleeve. */

import type { Vec } from '../../source/core/motion/space.ts';

export type Triangle = readonly [Vec, Vec, Vec];
type Axis = 0 | 1 | 2;

/** Each axis to look along, and the two across it. */
const VIEWS: readonly (readonly [along: Axis, u: Axis, v: Axis])[] = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
];

/** Points are sought by the square (this many centimetres wide) they are in, seen along an axis. */
const SQUARE = 3;
const squareOf = (value: number): number => Math.floor(value / SQUARE);
/** A square's own number; nothing here is a thousand squares wide. */
const numberOf = (i: number, j: number): number => (i + 500) * 1000 + j + 500;

/**
 * Looks from each point both ways along each axis, and counts how often it goes out through the surface
 * less how often in. More often out: that view says it is inside. Three of the six have to say so.
 */
export function insideOf(triangles: readonly Triangle[], points: readonly Vec[]): readonly boolean[] {
  const views = points.map(() => 0);
  for (const [along, u, v] of VIEWS) {
    const squares = new Map<number, number[]>();
    for (const [index, point] of points.entries()) {
      const square = numberOf(squareOf(point[u]), squareOf(point[v]));
      squares.set(square, [...(squares.get(square) ?? []), index]);
    }
    const above = points.map(() => 0);
    const below = points.map(() => 0);
    for (const [a, b, c] of triangles) {
      const [lastU, lastV] = [squareOf(Math.max(a[u], b[u], c[u])), squareOf(Math.max(a[v], b[v], c[v]))];
      for (let i = squareOf(Math.min(a[u], b[u], c[u])); i <= lastU; i += 1) {
        for (let j = squareOf(Math.min(a[v], b[v], c[v])); j <= lastV; j += 1) {
          for (const index of squares.get(numberOf(i, j)) ?? []) {
            const point = points[index] ?? a;
            const [x, y] = [point[u], point[v]];
            const [ax, ay, bx, by, cx, cy] = [a[u] - x, a[v] - y, b[u] - x, b[v] - y, c[u] - x, c[v] - y];
            // How much of the triangle lies opposite each corner: all of one sign when the line goes through it.
            const [ofA, ofB, ofC] = [bx * cy - by * cx, cx * ay - cy * ax, ax * by - ay * bx];
            const area = ofA + ofB + ofC;
            if (area === 0 || Math.min(ofA, ofB, ofC) * Math.max(ofA, ofB, ofC) < 0) continue;
            const met = (ofA * a[along] + ofB * b[along] + ofC * c[along]) / area;
            if (met > point[along]) above[index] = (above[index] ?? 0) + Math.sign(area);
            else below[index] = (below[index] ?? 0) - Math.sign(area);
          }
        }
      }
    }
    for (const index of views.keys()) views[index] = (views[index] ?? 0) + Number((above[index] ?? 0) > 0) + Number((below[index] ?? 0) > 0);
  }
  return views.map((count) => count >= 3);
}
