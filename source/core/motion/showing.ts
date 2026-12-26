/**
 * Plays a showing (`domain/figure-showing.ts`): the body at any moment, from the two moments of the track
 * on either side. A moment is whole numbers: each segment's turn as a quaternion, where the hips are, the
 * fingers and toes, how warm the muscles are, and where what is carried along has got to.
 */

import { SIDES, type Body, type Side } from '../../domain/figure.ts';
import type { Small } from './person.ts';
import { frameFrom, type Frame, type Turns } from './skeleton.ts';
import { mix, type Turn, type Vec } from './space.ts';

const TRUNK = ['pelvis', 'waist', 'chest', 'neck', 'head'] as const;
const LEG = ['thigh', 'shank', 'foot'] as const;
const ARM = ['upperArm', 'forearm', 'hand'] as const;
const TURNS = TRUNK.length + SIDES.length * (LEG.length + ARM.length);
/** Numbers a moment: the turns, then hips (3), grips (2), toes (2), warmth (4) and what is carried (2). */
export const MOMENT_SIZE = TURNS * 4 + 13;
/** One of a turn, a grip or a warmth is this much; a centimetre or a degree is `FINE`. */
export const WHOLE = 8000;
export const FINE = 100;

/** A track as it is stored: number by number through all its moments, each as its change from the moment before, which packs small. */
export function readTrack(stored: string): Int16Array {
  const changes = stored.split(' ').map(Number);
  const count = changes.length / MOMENT_SIZE;
  if (!Number.isInteger(count) || !changes.every(Number.isInteger)) throw new Error('The movement is not whole moments.');
  const track = new Int16Array(changes.length);
  for (let which = 0; which < MOMENT_SIZE; which += 1) {
    let value = 0;
    for (let moment = 0; moment < count; moment += 1) {
      value += changes[which * count + moment] ?? 0;
      track[moment * MOMENT_SIZE + which] = value;
    }
  }
  return track;
}

type Quaternion = readonly [number, number, number, number];

export interface Moment {
  readonly frame: Frame;
  readonly small: Small;
  /** How warm the muscles of each side are: those that work hardest, and those that help. */
  readonly warmth: Readonly<Record<Side, readonly [number, number]>>;
  /** Where what is carried along has got to. */
  readonly carried: Vec;
}

function turnOf([x, y, z, w]: Quaternion): Turn {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}

/** Between two turns that are close together: the straight line between them, brought back to length. */
function quaternionBetween(a: Quaternion, b: Quaternion, t: number): Quaternion {
  const same = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const [x, y, z, w] = [mix(a[0], b[0] * same, t), mix(a[1], b[1] * same, t), mix(a[2], b[2] * same, t), mix(a[3], b[3] * same, t)];
  const size = Math.hypot(x, y, z, w);
  return [x / size, y / size, z / size, w / size];
}

/** The body at a moment, `seconds` from the start; the movement repeats. `breath` is there only where one breathes to be seen. */
export function momentAt(track: Int16Array, rate: number, body: Body, seconds: number, breath?: readonly number[]): Moment {
  const count = track.length / MOMENT_SIZE;
  const now = (((seconds * rate) % count) + count) % count;
  const from = Math.floor(now) * MOMENT_SIZE;
  const to = (from + MOMENT_SIZE) % track.length;
  const t = now % 1;
  const number = (at: number, one: number): number => mix(track[from + at] ?? 0, track[to + at] ?? 0, t) / one;
  const quaternion = (start: number): Quaternion => [track[start] ?? 0, track[start + 1] ?? 0, track[start + 2] ?? 0, track[start + 3] ?? 0];
  let at = 0;
  const turns = <Name extends string>(names: readonly Name[]): Readonly<Record<Name, Turn>> => {
    const read = Object.fromEntries(
      names.map((name) => {
        const turn = turnOf(quaternionBetween(quaternion(from + at), quaternion(to + at), t));
        at += 4;
        return [name, turn];
      }),
    );
    const has = (made: Readonly<Record<string, Turn>>): made is Readonly<Record<Name, Turn>> => names.every((name) => name in made);
    if (!has(read)) throw new Error('A moment turns every segment.');
    return read;
  };
  const all: Turns = { trunk: turns(TRUNK), legs: { left: turns(LEG), right: turns(LEG) }, arms: { left: turns(ARM), right: turns(ARM) } };
  const hips: Vec = [number(at, FINE), number(at + 1, FINE), number(at + 2, FINE)];
  return {
    frame: frameFrom(body, all, hips),
    small: { grip: { left: number(at + 3, WHOLE / 2), right: number(at + 4, WHOLE / 2) }, toes: { left: number(at + 5, FINE), right: number(at + 6, FINE) }, ...(breath && { breath: mix(breath[Math.floor(now)] ?? 0, breath[Math.floor(now + 1) % count] ?? 0, t) }) },
    warmth: { left: [number(at + 7, WHOLE), number(at + 8, WHOLE)], right: [number(at + 9, WHOLE), number(at + 10, WHOLE)] },
    carried: [number(at + 11, FINE), 0, number(at + 12, FINE)],
  };
}
