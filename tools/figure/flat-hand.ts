/**
 * How a person's hand lies on something level: tipped so that its heel and its knuckles both touch, the
 * fingers opened until their tips touch too. Measured once for each hand; it lies so wherever it points.
 */

import type { LimbPatch } from '../../content/movements/movement.ts';
import { RELAXED } from '../../source/core/motion/person.ts';
import { outward } from '../../source/core/motion/skeleton.ts';
import { LEVEL, about, compose, cross, radians, unit, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Side } from '../../source/domain/figure.ts';
import { handTurn, withArm } from './limbs.ts';
import type { Skin } from './patches.ts';
import { fullPose, placeFigure } from './pose.ts';
import { solve } from './solve.ts';

export type Palm = 'down' | 'up';

/** A flat hand leans this many degrees on to the thumb's side: the little finger curls lower than the others, and would sink in. */
const LEANS = 9;
/** How far fingers may close (as `Small.grip`) to lie flat, and how far their tips go below the rest of the hand, in centimetres. */
const FINGERS = [-1.7, 0.3] as const;
const TIPS_BELOW = 0.1;

const UP: Vec = [0, 1, 0];

/** A hand pointing this way, seen from above, its heel tipped up by so many degrees. */
function lyingHand(side: Side, palm: Palm, fingers: Vec, tip: number): Turn {
  const way = unit([fingers[0], 0, fingers[2]]);
  const lean = palm === 'down' ? about(way, radians(outward(side) * LEANS)) : LEVEL;
  return compose(about(cross(UP, way), radians(tip)), compose(lean, handTurn(side, way, [0, palm === 'down' ? -1 : 1, 0])));
}

interface Lie {
  readonly tip: number;
  /** How far the wrist is above what the hand lies on. */
  readonly high: number;
  readonly grip: number;
}

function measured(skin: Skin, side: Side, palm: Palm): Lie {
  const standing = placeFigure(skin.body, fullPose({}));
  const arm = standing.arms[side];
  /** How far below the wrist these parts of the hand come. */
  const depth = (tip: number, grip: number, patches: readonly LimbPatch[]): number => {
    const hand = lyingHand(side, palm, [0, 0, 1], tip);
    const frame = withArm(standing, side, { ...arm, turn: { ...arm.turn, hand, forearm: hand } });
    const wrist = arm.at.wrist[1] + skin.shoulderShift(frame, side)[1];
    const small = { ...RELAXED, grip: { left: grip, right: grip } };
    return wrist - Math.min(...patches.flatMap((patch) => skin.points(frame, `${side}.${patch}`, small)).map(([, y]) => y));
  };
  const tip = solve((angle) => depth(angle, 0, ['knuckles']) - depth(angle, 0, ['hand.heel']), 0, 45);
  const palmDepth = (grip: number): number => depth(tip, grip, ['hand.heel', 'knuckles']);
  if (palm === 'up') return { tip, grip: 0, high: palmDepth(0) };
  const tipsAt = palmDepth(0) + TIPS_BELOW;
  let [open, closed]: [number, number] = [...FINGERS];
  for (let i = 0; i < 12; i += 1) {
    const grip = (open + closed) / 2;
    if (depth(tip, grip, ['fingers']) < tipsAt) open = grip;
    else closed = grip;
  }
  const grip = (open + closed) / 2;
  return { tip, grip, high: palmDepth(grip) };
}

const known = new WeakMap<Skin, Map<string, Lie>>();
/** A hand lying flat with its fingers pointing this way: how it is turned, how high its wrist is, and how open its fingers are. */
export function flatHand(skin: Skin, side: Side, palm: Palm, fingers: Vec): Omit<Lie, 'tip'> & { readonly turn: Turn } {
  const lies = known.get(skin) ?? new Map<string, Lie>();
  known.set(skin, lies);
  const lie = lies.get(`${side} ${palm}`) ?? measured(skin, side, palm);
  lies.set(`${side} ${palm}`, lie);
  return { turn: lyingHand(side, palm, fingers, lie.tip), high: lie.high, grip: lie.grip };
}
