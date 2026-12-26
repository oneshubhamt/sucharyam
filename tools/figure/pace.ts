/** The check of how a movement goes: that nothing jumps, that whoever stands up keeps their balance, and that the app plays what was settled. */

import { posePerson } from '../../source/core/motion/person.ts';
import { momentAt, readTrack } from '../../source/core/motion/showing.ts';
import { jointAt, type Frame } from '../../source/core/motion/skeleton.ts';
import { NONE, add, apply, length, mixVec, scale, subtract, type Vec } from '../../source/core/motion/space.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';
import { SIDES, type JointId } from '../../source/domain/figure.ts';
import { bodyPoints } from './body-points.ts';
import { LIMITS, cm, inSeconds, type Faults } from './limits.ts';
import { settledAt } from './plan.ts';
import { moments, posedAt, type Stage } from './stage.ts';
import { stopAt } from './timeline.ts';

const JOINTS: readonly JointId[] = ['head', ...SIDES.flatMap((side) => (['hip', 'knee', 'ankle', 'shoulder', 'elbow', 'wrist'] as const).map((joint) => `${side}.${joint}` as const))];

/** Nothing jumps. A stretch of time in which a joint goes far is halved, down to a hundredth of a second, to see how fast it went. */
export function speedFaults({ plan, fitted }: Stage): Faults {
  const shortest = 0.01;
  const far = (fitted.goesBack === undefined ? LIMITS.speed : LIMITS.walkingSpeed) * shortest;
  const jointsAt = (seconds: number): readonly Vec[] => {
    const { frame } = settledAt(plan, seconds);
    return JOINTS.map((joint) => jointAt(frame, joint));
  };
  const fast = (from: number, was: readonly Vec[], to: number, now: readonly Vec[]): Faults => {
    const gone = now.map((at, index) => length(subtract(at, was[index] ?? at)));
    const most = Math.max(...gone);
    if (most <= far) return [];
    if (to - from <= shortest) return [`${JOINTS[gone.indexOf(most)] ?? 'a joint'} moves at ${(most / (to - from)).toFixed(0)} cm a second, ${inSeconds(from)}`];
    const middle = (from + to) / 2;
    const half = jointsAt(middle);
    return [...fast(from, was, middle, half), ...fast(middle, half, to, now)];
  };
  const { seconds } = plan.timeline;
  const stretches = Math.ceil(seconds / 0.08);
  const at = Array.from({ length: stretches + 1 }, (_, index) => (index * seconds) / stretches);
  const joints = at.map(jointsAt);
  return at.slice(1).flatMap((to, index) => fast(at[index] ?? 0, joints[index] ?? [], to, joints[index + 1] ?? []));
}

/** A stretch is seen to be one (FIGURE §3, "Showing a stretch"): it starts slack, goes slowly into a hold, far enough to be seen, and shows its pull. */
export function stretchFaults({ plan: { timeline }, plan, movement: { keys, pull, nearer } }: Stage): Faults {
  if (pull === undefined) return ['it shows no pull'];
  const index = keys.findIndex(({ name }) => name === pull.at);
  const [slack, into] = [keys[index - 1], keys[index]];
  if (slack === undefined || into === undefined) return [`there is nothing before ${pull.at} to start from`];
  const [before, after] = [index - 1, index].map((which) => {
    const { frame } = settledAt(plan, stopAt(timeline, which).from);
    return JOINTS.map((joint) => jointAt(frame, joint));
  });
  const goes = Math.max(...(after ?? []).map((at, which) => length(subtract(at, before?.[which] ?? at))));
  const { stretch } = LIMITS;
  return [
    ...(slack.effort === 0 && slack.hold > 0 ? [] : ['it does not start slack']),
    ...(into.travel >= stretch.takes ? [] : ['it is gone into too quickly to follow']),
    ...(into.hold >= stretch.held ? [] : ['it is not held']),
    ...(goes >= stretch.goes || nearer !== undefined ? [] : [`nothing goes more than ${cm(goes)}, and no nearer picture shows it`]),
  ];
}

/** Where the body's weight is: Dempster's masses, as in Winter, each part's share of the body and how far along it its middle lies. */
function middleOfWeight({ trunk, legs, arms, body }: Frame): Vec {
  const parts: (readonly [share: number, from: Vec, to: Vec, along: number])[] = [
    [0.497, trunk.at.pelvis, trunk.at.neck, 0.5],
    [0.081, trunk.at.neck, add(trunk.at.skull, apply(trunk.turn.head, [0, body.head, 0])), 0.55],
  ];
  for (const side of SIDES) {
    const [leg, arm] = [legs[side], arms[side]];
    const toes = add(leg.at.ankle, apply(leg.turn.foot, [0, -body.ankleHeight, body.foot * 0.7]));
    const fingers = add(arm.at.wrist, apply(arm.turn.hand, [0, -body.hand, 0]));
    parts.push([0.1, leg.at.hip, leg.at.knee, 0.433], [0.0465, leg.at.knee, leg.at.ankle, 0.433], [0.0145, leg.at.ankle, toes, 0.5]);
    parts.push([0.028, arm.at.shoulder, arm.at.elbow, 0.436], [0.016, arm.at.elbow, arm.at.wrist, 0.43], [0.006, arm.at.wrist, fingers, 0.506]);
  }
  const whole = parts.reduce((sum, [share]) => sum + share, 0);
  return parts.map(([share, from, to, along]) => scale(mixVec(from, to, along), share / whole)).reduce(add, NONE);
}

/** Someone who rises from a seat has their weight over their feet from the moment the hips lift; or, lifted by arms that never let go, between the hands and the feet. */
export function balanceFaults({ plan, movement: { keys, bears, contacts }, person: { body } }: Stage): Faults {
  if (keys.every(({ seated = 1 }) => seated > 0)) return [];
  const frames = Array.from({ length: Math.ceil(plan.timeline.seconds / 0.05) }, (_, index) => settledAt(plan, index * 0.05).frame);
  const seat = frames[0]?.trunk.at.pelvis[1] ?? 0;
  const lifted = bears.some(({ on, part, lifted: off = [] }) => on === 'arm rests' && part.endsWith('hand.heel') && off.length === 0);
  const on = contacts.find((contact) => contact.do === 'feet')?.of ?? 'left';
  return frames.flatMap((frame, index) => {
    if (frame.trunk.at.pelvis[1] < seat + 3) return [];
    const heel = frame.legs[on].at.ankle[2] - body.foot * 0.2;
    const back = lifted ? Math.min(heel, frame.arms.left.at.wrist[2]) : heel;
    const weight = middleOfWeight(frame)[2];
    return weight > back + LIMITS.balance && weight < heel + body.foot - LIMITS.balance ? [] : [`the weight is ${cm(weight - heel)} ahead of the heel, ${inSeconds(index * 0.05)}`];
  });
}

/** The movement as the app plays it, between the moments written down, keeps to the one that was settled. */
export function playedFaults(stage: Stage, { track, rate, breath }: Showing, count: number): Faults {
  const { person } = stage;
  const read = readTrack(track);
  const points = bodyPoints(person).filter((_, index) => index % 41 === 0);
  return moments(stage, count).flatMap((seconds) => {
    const { frame, small } = momentAt(read, rate, person.body, seconds, breath);
    const [played, settled] = [posePerson(person, frame, small), posedAt(stage, seconds)];
    const apart = Math.max(...points.map(({ of, index }) => length(subtract(played.point(of, index), settled.point(of, index)))));
    return apart > LIMITS.played ? [`played, the body is ${cm(apart)} from where it should be, ${inSeconds(seconds)}`] : [];
  });
}
