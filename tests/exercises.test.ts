/**
 * Every exercise in the library, held to what it says of itself (PLAN §10, "One library"): its words and
 * sources, who checked it, and, played through on both bodies, that it stays inside its stated ranges,
 * its feet stay planted, it keeps its balance and it does not pass through its chair.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BODIES } from '../content/bodies.ts';
import { EXERCISES } from '../content/exercises.ts';
import { NORMAL_RANGES } from '../content/joints.ts';
import { MUSCLES } from '../content/muscles.ts';
import { exerciseOf } from '../source/app/library.ts';
import { frameAt, legAngles, momentOf, planMotion, type Frame } from '../source/core/motion/skeleton.ts';
import { add, apply, mixVec, NONE, scale, type Vec } from '../source/core/motion/space.ts';
import { poseAt } from '../source/core/motion/timeline.ts';
import type { Exercise, Range } from '../source/domain/exercise.ts';
import { BODY_IDS, LIMB_ANGLES, MIDDLE_ANGLES, SIDES, type JointAngle } from '../source/domain/figure.ts';
import { MUSCLE_IDS } from '../source/domain/muscles.ts';

const EVERY = EXERCISES.flat();
/** A twentieth of a second, and a tenth of a degree or a millimetre: finer than anyone sees. */
const STEP = 0.05;
const SLACK = 0.1;

const ranges = (of: Readonly<Partial<Record<JointAngle, Range>>>): Map<string, Range> => new Map(Object.entries(of));

/** Why an exercise may not be in the library, or nothing. */
function faultsOf(exercise: Exercise): string[] {
  const { id, muscles, how, motion, sources, collections, checked } = exercise;
  const all = [...muscles.primary, ...muscles.secondary, ...muscles.tertiary];
  const words = [exercise.name, exercise.description, ...exercise.steps, how.start, how.movement, how.tempo, how.breathing, ...how.mistakes, ...how.avoid];
  const holds: readonly (readonly [boolean, string])[] = [
    [/^[a-z]+(?:-[a-z]+)*$/u.test(id), 'its id is not lowercase words'],
    [words.every((word) => word.en.trim() !== ''), 'some of its words are missing'],
    [exercise.steps.length > 0 && exercise.steps.length <= 5, 'it has no steps, or more than five'],
    [sources.length > 0 && sources.every(({ title, gives }) => title !== '' && gives !== ''), 'it has no source'],
    [collections.length > 0, 'it is in no collection'],
    [!collections.includes('physio') || checked !== null, 'it is a physio exercise nobody has checked'],
    [checked === null || /^\d{4}-\d{2}-\d{2}$/u.test(checked.on), 'its check has no date'],
    [muscles.primary.length > 0 && new Set(all).size === all.length, 'its muscles are missing or named twice'],
    [motion.keys.length >= 2 && motion.keys.length <= 5, 'it has fewer than two key poses, or more than five'],
    [motion.keys.every(({ travel, hold }) => travel > 0 && hold >= 0), 'a key pose takes no time to reach'],
    [motion.stills.length > 0 && motion.stills.every((key) => key in motion.keys), 'its stills are not key poses'],
    [motion.props.every(({ satOnAt }) => satOnAt in motion.keys), 'its chair is sat on in no key pose'],
    [Object.keys(how.ranges).length > 0, 'it states no ranges'],
  ];
  return holds.filter(([held]) => !held).map(([, why]) => why);
}

/** Dempster's masses, as in Winter: each part's share of the body, and how far along it its middle lies. */
function balanceOf(frame: Frame): Vec {
  const { trunk, legs, arms, body } = frame;
  const parts: (readonly [number, Vec, Vec, number])[] = [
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

describe('the exercise library', () => {
  it('has whole entries, each version once, found by id and version', () => {
    for (const exercise of EVERY) assert.deepEqual(faultsOf(exercise), [], exercise.id);
    for (const versions of EXERCISES) {
      assert.equal(new Set(versions.map(({ id }) => id)).size, 1);
      assert.deepEqual(versions.map(({ version }) => version), versions.map((_, index) => index + 1));
      const latest = versions.at(-1);
      assert.ok(latest !== undefined && exerciseOf(latest.id) === latest && exerciseOf(latest.id, 1) === versions[0]);
      for (const { variantOf } of versions) assert.ok(variantOf === undefined || (variantOf !== latest.id && exerciseOf(variantOf) !== undefined));
    }
    assert.equal(new Set(EXERCISES.map((versions) => versions[0]?.id)).size, EXERCISES.length);
    assert.equal(exerciseOf('no-such-exercise'), undefined);
  });

  it('refuses a physio exercise nobody has checked, or one without a source', () => {
    const [exercise] = EVERY;
    assert.ok(exercise !== undefined);
    assert.deepEqual(faultsOf({ ...exercise, collections: ['physio'] }), ['it is a physio exercise nobody has checked']);
    assert.deepEqual(faultsOf({ ...exercise, collections: ['physio'], checked: { by: 'A physiotherapist', on: '2026-12-22' } }), []);
    assert.deepEqual(faultsOf({ ...exercise, sources: [] }), ['it has no source']);
  });

  it('names every muscle', () => {
    for (const id of MUSCLE_IDS) assert.ok(MUSCLES[id].en !== '' && MUSCLES[id].anatomical.startsWith('muscul'), id);
  });

  it('states ranges inside what the joint normally does', () => {
    const normal = ranges(NORMAL_RANGES);
    for (const { id, how } of EVERY) {
      for (const [joint, [least, most]] of ranges(how.ranges)) {
        const [low, high] = normal.get(joint) ?? [-Infinity, Infinity];
        assert.ok(least < most && least >= low && most <= high, `${id}: ${joint}`);
      }
    }
  });
});

for (const exercise of EVERY) {
  for (const id of BODY_IDS) {
    describe(`${exercise.id}, version ${String(exercise.version)}, on the ${id} body`, () => {
      const plan = planMotion(exercise.motion, BODIES[id]);
      const moments = Array.from({ length: Math.ceil(plan.timeline.seconds / STEP) }, (_, index) => index * STEP);
      const start = frameAt(plan, 0);

      it('stays inside its own ranges and every joint\'s normal ones, all the way', () => {
        const stated = ranges(exercise.how.ranges);
        const normal = ranges(NORMAL_RANGES);
        for (const at of moments) {
          const pose = new Map(Object.entries(poseAt(plan.timeline, at)));
          const frame = frameAt(plan, at);
          const check = (joint: string, value: number): void => {
            for (const [least, most] of [stated.get(joint), normal.get(joint)].filter((range) => range !== undefined)) {
              assert.ok(value >= least - SLACK && value <= most + SLACK, `${joint} is ${value.toFixed(1)} at ${at.toFixed(2)} s`);
            }
          };
          for (const joint of MIDDLE_ANGLES) check(joint, pose.get(joint) ?? NaN);
          for (const side of SIDES) {
            const leg = new Map<string, number>(Object.entries(legAngles(frame, side)));
            for (const joint of LIMB_ANGLES) check(joint, leg.get(joint) ?? pose.get(`${side}.${joint}`) ?? NaN);
          }
        }
      });

      it('keeps its feet planted, and the pose needs almost no help to do it', () => {
        for (const at of moments) {
          const frame = frameAt(plan, at);
          const pose = new Map(Object.entries(poseAt(plan.timeline, at)));
          for (const side of exercise.motion.planted) {
            frame.legs[side].at.ankle.forEach((value, axis) => {
              assert.ok(Math.abs(value - (start.legs[side].at.ankle[axis] ?? NaN)) < SLACK);
            });
            for (const [joint, value] of Object.entries(legAngles(frame, side))) {
              assert.ok(Math.abs(value - (pose.get(`${side}.${joint}`) ?? NaN)) < 8, `${joint} was changed to ${value.toFixed(1)} at ${at.toFixed(2)} s`);
            }
          }
        }
      });

      const chair = exercise.motion.props[0];
      if (chair !== undefined) {
        const seated = frameAt(plan, momentOf(plan, chair.satOnAt));
        const offTheSeat = (frame: Frame): boolean => frame.trunk.at.pelvis[1] > seated.trunk.at.pelvis[1] + 1.5;

        it('keeps its weight over its feet whenever it is off the seat', () => {
          assert.ok(moments.some((at) => offTheSeat(frameAt(plan, at))));
          for (const at of moments) {
            const frame = frameAt(plan, at);
            if (!offTheSeat(frame)) continue;
            const heel = frame.legs.left.at.ankle[2] - frame.body.foot * 0.2;
            const middle = balanceOf(frame)[2];
            assert.ok(middle > heel && middle < heel + frame.body.foot, `${(middle - heel).toFixed(1)} cm from the heel at ${at.toFixed(2)} s`);
          }
        });

        it('never sinks into the seat', () => {
          for (const at of moments) assert.ok(frameAt(plan, at).trunk.at.pelvis[1] > seated.trunk.at.pelvis[1] - 1, `at ${at.toFixed(2)} s`);
        });
      }
    });
  }
}
