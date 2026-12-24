/** Finding the angle that closes a gap, and how far something may go. */

import { clamp } from '../../source/core/motion/space.ts';

/** A gap (cm) this small needs no turning; this small, it is closed. */
const NOTHING = 0.01;
const CLOSED = 0.05;
/** How many steps outward a change of sign is looked for in, and how many times it is then halved. */
const STEPS = 16;
const HALVINGS = 18;

type Try = readonly [angle: number, gap: number];

/** Steps outward from an angle until the gap changes sign, then halves; the better of that and the best so far. */
function searched(gap: (angle: number) => number, from: number, reach: number, best: Try): number {
  for (let step = 0; step < STEPS; step += 1) {
    for (const way of [1, -1]) {
      let near = from + (way * step * reach) / STEPS;
      let far = from + (way * (step + 1) * reach) / STEPS;
      const sign = gap(near);
      if (sign * gap(far) > 0) continue;
      for (let i = 0; i < HALVINGS; i += 1) {
        const middle = (near + far) / 2;
        if (gap(middle) * sign > 0) near = middle;
        else far = middle;
      }
      const middle = (near + far) / 2;
      return Math.abs(gap(middle)) < Math.abs(best[1]) ? middle : best[0];
    }
  }
  return best[0];
}

/** The angle, within `reach` degrees of `from`, at which `gap` is nothing: by secants, then by searching if that wanders. */
export function solve(gap: (angle: number) => number, from: number, reach = 40): number {
  let was: Try = [from, gap(from)];
  if (Math.abs(was[1]) < NOTHING || !Number.isFinite(was[1])) return from;
  const next = from + (Math.abs(was[1]) > 2 ? 4 : 1);
  let now: Try = [next, gap(next)];
  for (let i = 0; i < 9 && Math.abs(now[1]) > NOTHING; i += 1) {
    const slope = (now[1] - was[1]) / (now[0] - was[0]);
    if (!Number.isFinite(slope) || Math.abs(slope) < 1e-4) break;
    const angle = clamp(clamp(now[0] - now[1] / slope, now[0] - 15, now[0] + 15), from - reach, from + reach);
    if (angle === now[0]) break;
    was = now;
    now = [angle, gap(angle)];
  }
  if (Math.abs(now[1]) <= CLOSED) return now[0];
  return searched(gap, from, reach, Math.abs(was[1]) < Math.abs(now[1]) ? was : now);
}

/** The furthest from the first of these values, towards the second, that is still so. */
export function furthest(from: number, to: number, isSo: (value: number) => boolean): number {
  let [so, not] = [from, to];
  for (let i = 0; i < 12; i += 1) {
    const middle = (so + not) / 2;
    if (isSo(middle)) so = middle;
    else not = middle;
  }
  return (so + not) / 2;
}
