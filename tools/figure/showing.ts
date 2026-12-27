/** Writes a movement down as the app plays it (`domain/figure-showing.ts`). */

import type { Movement } from '../../content/movements/movement.ts';
import { FINE, MOMENT_SIZE, WHOLE } from '../../source/core/motion/showing.ts';
import { longOf, strapWhere } from '../../source/core/motion/strap.ts';
import { jointAt } from '../../source/core/motion/skeleton.ts';
import { add, axis, dot, scale, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Cue, FurniturePiece, Pull, Showing, Strap } from '../../source/domain/figure-showing.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { restOf } from './body-points.ts';
import type { Piece } from './furniture.ts';
import { skinOf } from './patches.ts';
import { between, settledAt } from './plan.ts';
import type { Settled } from './settle.ts';
import type { Stage } from './stage.ts';
import { strapOf } from './strap.ts';
import { stopAt, type WholeKey } from './timeline.ts';

/** About how many moments a second are written: enough that, played, no point of the body is over 0.2 cm from where it was settled. */
const RATE = 15;
/** Walking is quicker: so many from each key pose to the next, so that a foot goes back with the ground between them too, and the moment it lands is one of them. */
const WALKING_STEPS = 5;

/** A turn as a quaternion (x, y, z, w), worked out from its largest part, which keeps it exact. */
function quaternionOf([[a, b, c], [d, e, f], [g, h, i]]: Turn): readonly number[] {
  const whole = a + e + i;
  if (whole > 0) {
    const s = Math.sqrt(whole + 1) * 2;
    return [(h - f) / s, (c - g) / s, (d - b) / s, s / 4];
  }
  if (a > e && a > i) {
    const s = Math.sqrt(1 + a - e - i) * 2;
    return [s / 4, (b + d) / s, (c + g) / s, (h - f) / s];
  }
  if (e > i) {
    const s = Math.sqrt(1 + e - a - i) * 2;
    return [(b + d) / s, s / 4, (f + h) / s, (c - g) / s];
  }
  const s = Math.sqrt(1 + i - a - e) * 2;
  return [(c + g) / s, (f + h) / s, s / 4, (d - b) / s];
}

/** Every turn of a moment, in the order `core/motion/showing.ts` reads them. */
const turnsOf = ({ frame: { trunk, legs, arms } }: Settled): readonly Turn[] => [
  ...(['pelvis', 'waist', 'chest', 'neck', 'head'] as const).map((name) => trunk.turn[name]),
  ...SIDES.flatMap((side) => (['thigh', 'shank', 'foot'] as const).map((name) => legs[side].turn[name])),
  ...SIDES.flatMap((side) => (['upperArm', 'forearm', 'hand'] as const).map((name) => arms[side].turn[name])),
];

/** How much a leg's muscles still work with the weight over the other: enough to be seen, and seen to be less. */
const LIGHTLY = 0.3;
/** How warm the muscles of a side are that work hardest (0), and that help (1). */
function warmthOf(works: readonly Side[], side: Side, which: 0 | 1): (key: WholeKey) => number {
  const share = (over: Side | undefined): number => (!works.includes(side) ? 0 : over === undefined || over === side ? 1 : LIGHTLY);
  return ({ effort, over }) => (typeof effort === 'number' ? effort : effort[which]) * share(over);
}

/** Where what is carried has got to: under the middle of its part of the body, or a little ahead of it. */
function carriedTo({ person, fitted: { carried } }: Stage, { frame, small }: Settled): readonly [x: number, z: number] {
  if (carried === undefined) return [0, 0];
  const points = skinOf(person).points(frame, carried.under, small);
  const [x, , z] = scale(points.reduce(add), 1 / points.length);
  return [x, z + (carried.ahead ?? 0)];
}

/** A track's moments, `count` of them, number by number: each as its change from the moment before, which packs small. */
function trackOf(stage: Stage, count: number): string {
  const { timeline } = stage.plan;
  let was: readonly (readonly number[])[] = [];
  const moments = Array.from({ length: count }, (_, index) => {
    const seconds = (index * timeline.seconds) / count;
    const settled = settledAt(stage.plan, seconds);
    const { frame, small } = settled;
    // A turn can be written two ways; the one nearer the moment before leaves the smaller change.
    was = turnsOf(settled).map((turn, which) => {
      const now = quaternionOf(turn);
      const near = (was[which] ?? now).reduce((sum, value, part) => sum + value * (now[part] ?? 0), 0);
      return near < 0 ? now.map((value) => -value) : now;
    });
    return [
      ...was.flat().map((value) => value * WHOLE),
      ...frame.trunk.at.pelvis.map((value) => value * FINE),
      ...SIDES.map((side) => (small.grip[side] * WHOLE) / 2),
      ...SIDES.map((side) => small.toes[side] * FINE),
      ...SIDES.flatMap((side) => ([0, 1] as const).map((which) => between(timeline, seconds, warmthOf(stage.movement.works, side, which)) * WHOLE)),
      ...carriedTo(stage, settled).map((value) => value * FINE),
    ].map(Math.round);
  });
  if (moments.some((moment) => moment.length !== MOMENT_SIZE || moment.some((value) => Math.abs(value) > 32767))) throw new Error('A moment does not fit in the track.');
  return Array.from({ length: MOMENT_SIZE }, (_, which) => moments.map((moment, index) => (moment[which] ?? 0) - (moments[index - 1]?.[which] ?? 0)))
    .flat()
    .join(' ');
}

/** Of these points only the outermost, for a picture of them all from any side: the furthest each of many ways. */
function outermost(points: readonly Vec[]): readonly Vec[] {
  const found = new Set<Vec>();
  for (let step = 0; step < 48; step += 1) {
    const turn = (step * Math.PI) / 24;
    for (const up of [-0.9, -0.5, 0, 0.5, 0.9]) {
      const level = Math.sqrt(1 - up * up);
      const way: Vec = [Math.cos(turn) * level, up, Math.sin(turn) * level];
      let [furthest, most]: [Vec | undefined, number] = [undefined, -Infinity];
      for (const point of points) {
        // A hair's breadth further is not worth another point.
        if (dot(point, way) > most + 0.05) [furthest, most] = [point, dot(point, way)];
      }
      if (furthest !== undefined) found.add(furthest);
    }
  }
  return [...found];
}

const EDGES = ['palm', 'arm', 'heel', 'ball', 'sole', 'knee.front', 'thigh.front', 'shoulder.side'] as const;
/** The outside of the body at every key pose, of its arrows, and of what else the picture has to hold. */
function boundsOf({ person, plan, movement, fitted: { seen = [] } }: Stage): readonly Vec[] {
  const skin = skinOf(person);
  const points = plan.timeline.stops.flatMap(({ from }) => {
    const { frame, small } = settledAt(plan, from);
    const { at, turn } = frame.trunk;
    const patches = [...(['head.back', 'head.left', 'head.right', 'blades', 'seat'] as const), ...SIDES.flatMap((side) => EDGES.map((edge) => `${side}.${edge}` as const))];
    return [at.skull, ...patches.flatMap((patch) => skin.points(frame, patch, small)), add(at.skull, scale(axis(turn.head, 1), person.body.head))];
  });
  const arrows = movement.arrows.flatMap(({ to, at, from, way, near }) => {
    const { frame } = settledAt(plan, stopAt(plan.timeline, movement.keys.findIndex(({ name }) => name === to)).from);
    const start = add(jointAt(frame, at), from);
    return near ? [] : [start, add(start, way)];
  });
  return outermost([...points, ...arrows, ...seen]);
}

/** An arrow shows on the way to its key pose; one that stays, through the hold too. */
function cueOf({ plan: { timeline }, movement: { keys } }: Stage, { to: name, since, at, from, way, stays, near }: Movement['arrows'][number]): Cue {
  const indexOf = (wanted: string): number => keys.findIndex((key) => key.name === wanted);
  const index = indexOf(name);
  const to = stopAt(timeline, index);
  const reached = index === 0 ? timeline.seconds : to.from;
  return { at, from, way, during: [stopAt(timeline, since === undefined ? index - 1 : indexOf(since)).until, reached], ...(stays && { until: to.until }), ...(near && { near }) };
}

/** A pull grows on the way to its key pose, stays while it is held, and is gone half way back. */
function pullOf({ plan: { timeline }, movement: { keys } }: Stage, { at, ...pull }: NonNullable<Movement['pull']>): Pull {
  const index = keys.findIndex((key) => key.name === at);
  const held = stopAt(timeline, index);
  const next = index + 1 < keys.length ? stopAt(timeline, index + 1).from : timeline.seconds;
  return { ...pull, grows: [stopAt(timeline, index - 1).until, held.from], stays: held.until, gone: (held.until + next) / 2 };
}

/** A long top ends at the hip on a body that stays sitting or lying, where it would otherwise ride up or spread. */
function hemOf({ person, movement: { furniture, keys } }: Stage): number | null {
  if (furniture.is === 'counter' || furniture.is === 'table' || furniture.is === 'step' || furniture.is === 'path' || keys.some(({ seated = 1 }) => seated < 1)) return null;
  return restOf(person, 'left.thigh').at[1] + (furniture.is === 'chair' ? 2 : -1);
}

/** Trousers as long as they are would touch the floor behind a heel that a straight leg rests on. */
const CUFFS_ABOVE_ANKLE = 2.5;
function cuffsOf({ person, movement: { bears } }: Stage): Showing['cuffs'] {
  const onFloor = (part: 'heel' | 'ball') => (side: Side): boolean => bears.some((bearing) => bearing.on === 'floor' && bearing.part === `${side}.${part}`);
  const side = SIDES.find((one) => onFloor('heel')(one) && !onFloor('ball')(one));
  return side && { side, at: person.body.ankleHeight + CUFFS_ABOVE_ANKLE };
}

const drawn = ({ shape, light, dark, line, faces, gives }: Piece): FurniturePiece => ({ shape, light, ...(dark !== undefined && { dark }), ...(line !== undefined && { line }), ...(faces && { faces }), ...(gives !== undefined && { gives }) });

/** A strap, or a band as long as it is in the first key pose, where it is only just pulled. */
export function strapFor({ person, movement, plan, fitted: { tied } }: Stage): Strap | undefined {
  const { setting: { strap, skin } } = plan;
  if (strap === undefined || movement.strap === undefined) return undefined;
  const points = strapOf(skin, strap.loop, strap.hands, tied);
  return { points, ...(movement.strap.is === 'band' && { slack: longOf(strapWhere(person, settledAt(plan, 0).frame, { points })) }) };
}

export function showingOf(stage: Stage): Showing {
  const { movement, plan: { timeline }, fitted } = stage;
  const { works, view, turns, nearer, pull, shod, arrows, stills, keys } = movement;
  const count = fitted.goesBack === undefined ? Math.round(timeline.seconds * RATE) : keys.length * WALKING_STEPS;
  const cuffs = cuffsOf(stage);
  const strap = strapFor(stage);
  return {
    seconds: timeline.seconds,
    rate: count / timeline.seconds,
    track: trackOf(stage, count),
    ...(keys.some(({ breath }) => breath !== undefined) && { breath: Array.from({ length: count }, (_, index) => between(timeline, (index * timeline.seconds) / count, ({ breath = 0 }) => breath)) }),
    works,
    view,
    ...(turns && { turns }),
    ...(nearer && { nearer }),
    cues: arrows.map((arrow) => cueOf(stage, arrow)),
    ...(pull && { pull: pullOf(stage, pull) }),
    ...(shod && { shod }),
    // A moment inside the hold.
    stills: stills.map((name) => stopAt(timeline, keys.findIndex((key) => key.name === name)).from + 0.01),
    furniture: [...fitted.pieces.map(drawn), ...(fitted.carried ? [{ ...drawn(fitted.carried.piece), carried: true as const }] : [])],
    ...(strap && { strap }),
    shades: fitted.shades,
    ...(fitted.goesBack !== undefined && { goesBack: fitted.goesBack }),
    ...(fitted.tiled && { tiled: true }),
    bounds: boundsOf(stage),
    hem: hemOf(stage),
    ...(cuffs && { cuffs }),
  };
}
