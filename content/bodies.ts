/**
 * The figure's two bodies (PLAN §10): one skeleton, two sets of proportions.
 *
 * Lengths are fractions of standing height, after Drillis and Contini (Body Segment Parameters, 1966), as
 * drawn in Winter, Biomechanics and Motor Control of Human Movement: hip 0.530, knee 0.285, ankle 0.039
 * and shoulder 0.818 of height above the floor; upper arm 0.186, forearm 0.146, hand 0.108, foot 0.152.
 * That table is one set for everybody. What sets the female body apart (hip joints wider for her height,
 * so the thigh runs further inward to the knee, and narrower shoulders) is set by eye for the simple
 * drawing. The owner's sister checks it, and package 1.4b-2 sets it again from the atlas.
 */

import type { Body, BodyId } from '../source/domain/figure.ts';

interface Build {
  readonly height: number;
  readonly hipHalf: number;
  readonly kneeInward: number;
  readonly shoulderHalf: number;
}

function bodyOf(id: BodyId, build: Build): Body {
  const of = (fraction: number): number => build.height * fraction;
  return {
    id,
    height: build.height,
    hipHalf: of(build.hipHalf),
    kneeInward: of(build.kneeInward),
    thigh: of(0.245),
    shank: of(0.246),
    ankleHeight: of(0.039),
    foot: of(0.152),
    pelvis: of(0.075),
    waist: of(0.1),
    chest: of(0.125),
    neck: of(0.055),
    head: of(0.115),
    shoulderHalf: of(build.shoulderHalf),
    shoulderDrop: of(0.04),
    upperArm: of(0.186),
    forearm: of(0.146),
    hand: of(0.108),
  };
}

export const BODIES: Readonly<Record<BodyId, Body>> = {
  female: bodyOf('female', { height: 160, hipHalf: 0.054, kneeInward: 0.017, shoulderHalf: 0.099 }),
  male: bodyOf('male', { height: 172, hipHalf: 0.05, kneeInward: 0.011, shoulderHalf: 0.108 }),
};
