/**
 * The arrows beside a person who moves (docs/FIGURE.md §3). There is one arrow, whatever it says: a slender
 * stroke that swells into its head, and bends as the part beside it travels. One arrow is the way to move. Two of
 * them back to back, a little smaller and in the blue of a stretched muscle, are a muscle pulled both ways.
 */

import { ease } from '../../../core/motion/camera.ts';
import { clamp, mix, reversed } from '../../../core/motion/space.ts';
import type { Cue, Pull } from '../../../domain/figure-showing.ts';

/** A place on the picture: across and down. */
export type Spot = readonly [number, number];

/** The arrow, in the page's own pixels: its stroke at the tail and at the head, the head, and the least it is long. */
const ARROW = { tail: 1.4, neck: 3.4, headLong: 11, headWide: 10, shortest: 27 } as const;
/** The light round it, so that it shows on anything. */
const ROUND = { colour: '#fbf9f5', wide: 1.5 } as const;
/** The way something moves; and a pull. */
const CUE = { colour: '#1a7567', size: 1 } as const;
const PULL = { colour: '#4a6cd2', size: 0.7 } as const;
/** The most an arrow bends: this part of its length to the side. */
const MOST_BENT = 0.13;
/** How much of the way between its two joints a pull covers as it starts, and in full; and how it bends round the limb. */
const REACH = { least: 0.24, most: 0.78, bent: 0.04 } as const;
/** This part of the way through its time a movement, which ends gently, is seen to have arrived: its arrow is gone. */
const ARRIVED = 0.8;

/** How strongly an arrow shows at a moment: it comes and goes with the movement, or stays through the hold. */
export function strengthOf({ during: [from, to], until }: Cue, seconds: number, length: number): number {
  const at = seconds % length;
  if (at < from || at > (until ?? to)) return 0;
  const part = (at - from) / (to - from);
  return until === undefined ? Math.sin(Math.PI * Math.min(1, part / ARRIVED)) ** 0.6 : ease(Math.min(1, part * 3));
}

/** How far a pull has grown, and how strongly it shows. */
export function pullAt({ grows: [from, to], stays, gone }: Pull, seconds: number, length: number): { readonly grown: number; readonly strength: number } {
  const at = seconds % length;
  const grown = ease(clamp((at - from) / (to - from), 0, 1));
  return { grown, strength: at > stays ? Math.max(0, 1 - (at - stays) / (gone - stays)) : Math.min(1, grown * 5) };
}

/** A place so far along the straight way from one to another, and so far to its right, both as parts of its length. */
const beside = ([x, y]: Spot, [toX, toY]: Spot, along: number, off: number): Spot => [mix(x, toX, along) - (toY - y) * off, mix(y, toY, along) + (toX - x) * off];

/** How far a way through three places bends to its right, as a part of its length; nothing where it hardly goes anywhere. */
export function bentThrough([start, middle, end]: readonly [Spot, Spot, Spot], least: number): number {
  const [wayX, wayY] = [end[0] - start[0], end[1] - start[1]];
  const long = Math.hypot(wayX, wayY);
  if (long < least) return 0;
  return clamp((wayX * (middle[1] - start[1]) - wayY * (middle[0] - start[0])) / long ** 2, -MOST_BENT, MOST_BENT);
}

/** The outline of an arrow from one place to another, `bent` to the right of the way by that part of its length. */
export function outlineOf(from: Spot, to: Spot, bent: number, unit: number): readonly Spot[] {
  const { tail, neck, headLong, headWide } = ARROW;
  const [turnX, turnY] = beside(from, to, 0.5, 2 * bent);
  const place = (t: number): Spot => [mix(mix(from[0], turnX, t), mix(turnX, to[0], t), t), mix(mix(from[1], turnY, t), mix(turnY, to[1], t), t)];
  const base = clamp(1 - (headLong * unit) / Math.hypot(to[0] - from[0], to[1] - from[1]), 0, 1);
  const steps = Array.from({ length: 9 }, (_, step) => (step / 8) * base);
  const side = (way: 1 | -1): readonly Spot[] =>
    steps.map((t) => {
      const [here, next] = [place(t), place(t + 0.01)];
      const long = Math.hypot(next[0] - here[0], next[1] - here[1]) || 1;
      return beside(here, next, 0, (way * unit * mix(tail, neck, t / (base || 1))) / 2 / long);
    });
  const foot = place(base);
  const wide = (headWide * unit) / 2 / (Math.hypot(to[0] - foot[0], to[1] - foot[1]) || 1);
  // The barbs lie a little behind the neck.
  return [...side(1), beside(foot, to, -0.12, wide), to, beside(foot, to, -0.12, -wide), ...reversed(side(-1))];
}

function draw(paper: CanvasRenderingContext2D, outlines: readonly (readonly Spot[])[], colour: string, unit: number, strength: number): void {
  paper.save();
  paper.beginPath();
  for (const outline of outlines) {
    for (const [index, [x, y]] of outline.entries()) {
      if (index === 0) paper.moveTo(x, y);
      else paper.lineTo(x, y);
    }
    paper.closePath();
  }
  paper.globalAlpha = strength;
  paper.lineJoin = 'round';
  // Its own colour is drawn a little over its edge, which rounds its corners.
  for (const [shade, wide] of [[ROUND.colour, 1 + 2 * ROUND.wide], [colour, 1]] as const) {
    paper.strokeStyle = shade;
    paper.fillStyle = shade;
    paper.lineWidth = wide * unit;
    paper.stroke();
    paper.fill();
  }
  paper.restore();
}

/** The way something moves: an arrow from one place to another, bent like the way its joint goes. */
export function drawWay(paper: CanvasRenderingContext2D, from: Spot, to: Spot, joint: readonly [Spot, Spot, Spot], unit: number, strength: number): void {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const tip = beside(from, to, Math.max(1, (ARROW.shortest * unit) / long), 0);
  draw(paper, [outlineOf(from, tip, bentThrough(joint, ARROW.shortest * unit), CUE.size * unit)], CUE.colour, unit, strength);
}

/** The pull on a muscle between two joints, `off` to the right of the way from one to the other. */
export function drawPull(paper: CanvasRenderingContext2D, from: Spot, to: Spot, middle: number, off: number, grown: number, unit: number, strength: number): void {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const half = Math.max(mix(REACH.least, REACH.most, grown) / 2, (ARROW.shortest * PULL.size * unit * 0.62) / long);
  const round = Math.sign(off) * REACH.bent;
  const heart = beside(from, to, middle, off / long + round * half * 2);
  const outlines = ([1, -1] as const).map((way) => outlineOf(heart, beside(from, to, middle + half * way, off / long), round * way, PULL.size * unit));
  draw(paper, outlines, PULL.colour, unit, strength);
}
