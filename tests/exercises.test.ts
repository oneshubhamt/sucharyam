/**
 * Every exercise in the library, held to what it says of itself (PLAN §10, "One library"): its words and
 * sources, who checked it, and, played through by each of the figure's people, that it stays inside its
 * stated ranges. How its movement rests, moves and keeps its balance: `tools/figure/rest.test.ts`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXERCISES } from '../content/exercises.ts';
import { MOVEMENTS } from '../content/movements.ts';
import { NORMAL_RANGES } from '../content/joints.ts';
import { MUSCLES } from '../content/muscles.ts';
import { exerciseOf, exercisesByHeading } from '../source/app/library.ts';
import type { Frame } from '../source/core/motion/skeleton.ts';
import { momentAt, readTrack } from '../source/core/motion/showing.ts';
import { back, compose, degrees, type Turn } from '../source/core/motion/space.ts';
import type { Exercise, Range } from '../source/domain/exercise.ts';
import { PERSON_IDS } from '../source/domain/figure-person.ts';
import { SIDES, type JointAngle } from '../source/domain/figure.ts';
import { MUSCLE_IDS } from '../source/domain/muscles.ts';
import { stretchFaults } from '../tools/figure/pace.ts';
import { LIMITS } from '../tools/figure/limits.ts';
import { personFor } from '../tools/figure/people.ts';
import { armAngles, legAngles } from '../tools/figure/pose.ts';
import { stageOf } from '../tools/figure/stage.ts';
import { MOVEMENT_NAMES, finished } from '../tools/figure/write.ts';

const EVERY = EXERCISES.flat();
/** A fiftieth of a second, and a degree and a half: finer than anyone sees. */
const STEP = 0.02;
const SLACK = 1.5;

const ranges = (of: Readonly<Partial<Record<JointAngle, Range>>>): Map<string, Range> => new Map(Object.entries(of));

/** Why an exercise may not be in the library, or nothing. */
function faultsOf(exercise: Exercise): string[] {
  const { id, muscles, how, movement, sources, collections, checked } = exercise;
  const all = [...muscles.primary, ...muscles.secondary, ...muscles.tertiary];
  const words = [exercise.name, exercise.description, ...exercise.steps, how.start, how.movement, how.tempo, how.breathing, ...how.mistakes, ...how.avoid];
  const holds: readonly (readonly [boolean, string])[] = [
    [/^[a-z]+(?:-[a-z]+)*$/u.test(id), 'its id is not lowercase words'],
    [words.every((word) => word.en.trim() !== ''), 'some of its words are missing'],
    [exercise.steps.length > 0 && exercise.steps.length <= 5, 'it has no steps, or more than five'],
    [sources.length > 0 && sources.every(({ title, gives }) => title !== '' && gives !== ''), 'it has no source'],
    [collections.length > 0, 'it is in no collection'],
    [checked === null || /^\d{4}-\d{2}-\d{2}$/u.test(checked.on), 'its check has no date'],
    [muscles.primary.length > 0 && new Set(all).size === all.length, 'its muscles are missing or named twice'],
    [MOVEMENT_NAMES.includes(movement), 'no movement shows it'],
    [Object.keys(how.ranges).length > 0, 'it states no ranges'],
  ];
  return holds.filter(([held]) => !held).map(([, why]) => why);
}

describe('the exercise library', () => {
  it('shows the latest of every exercise under a heading, once', () => {
    const shown = exercisesByHeading().flatMap(({ exercises }) => exercises);
    assert.equal(shown.length, EXERCISES.length);
    assert.deepEqual(new Set(shown.map(({ id }) => id)), new Set(EXERCISES.map(([first]) => first?.id)));
    for (const exercise of shown) assert.equal(exercise, exerciseOf(exercise.id));
  });

  it('shows every stretch as one, on everybody, and nothing else as a stretch', () => {
    for (const { id, kind, movement: name } of EVERY) {
      const movement = MOVEMENTS[name];
      assert.ok(movement !== undefined);
      if (kind === 'stretch') for (const person of PERSON_IDS) assert.deepEqual(stretchFaults(stageOf(personFor(person), movement)), [], `${id}, ${person}`);
      else assert.equal(movement.pull, undefined, id);
    }
  });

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

  it('are refused without a source, or without a movement that shows them', () => {
    const [exercise] = EVERY;
    assert.ok(exercise !== undefined);
    assert.deepEqual(faultsOf({ ...exercise, sources: [] }), ['it has no source']);
    assert.deepEqual(faultsOf({ ...exercise, movement: 'no-such-movement' }), ['no movement shows it']);
  });

  it('names every muscle', () => {
    for (const id of MUSCLE_IDS) assert.ok(MUSCLES[id].en !== '' && /^(?:muscul|diaphragma$)/u.test(MUSCLES[id].anatomical), id);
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

/** How far one part of the trunk is bent forward on another, in degrees. */
function bentOn(from: Turn, to: Turn): number {
  const turn = compose(back(from), to);
  return degrees(Math.atan2(turn[2][1], turn[1][1]));
}
/** The angles of one moment that ranges are stated for, or that no real joint goes past: the trunk's, and one leg's and one arm's. */
function anglesOf(frame: Frame, side: 'left' | 'right'): readonly (readonly [string, number])[] {
  const { pelvis, chest, head } = frame.trunk.turn;
  return [
    ['pelvis.tilt', degrees(Math.atan2(pelvis[2][1], pelvis[1][1]))],
    ['spine.flex', bentOn(pelvis, chest)],
    ['neck.flex', bentOn(chest, head)],
    ...Object.entries(legAngles(frame, side)),
    ...Object.entries(armAngles(frame, side)),
  ];
}

for (const exercise of EVERY) {
  describe(`${exercise.id}, version ${String(exercise.version)}, as each person does it`, () => {
    for (const id of PERSON_IDS) {
      const { seconds, rate, track: stored, works } = finished(exercise.movement, id);
      const track = readTrack(stored);
      const { body } = personFor(id);
      const frames = Array.from({ length: Math.ceil(seconds / STEP) }, (_, index) => momentAt(track, rate, body, index * STEP).frame);

      it(`stays inside its own ranges and every joint's normal ones: ${id}`, () => {
        const stated = ranges(exercise.how.ranges);
        const normal = ranges(NORMAL_RANGES).set('wrist.twist', [-LIMITS.wristTwist, LIMITS.wristTwist]);
        for (const frame of frames) {
          for (const side of SIDES) {
            for (const [joint, value] of anglesOf(frame, side)) {
              for (const range of [works.includes(side) ? stated.get(joint) : undefined, normal.get(joint)]) {
                if (range !== undefined) assert.ok(value >= range[0] - SLACK && value <= range[1] + SLACK, `${side} ${joint} is ${value.toFixed(1)}`);
              }
            }
          }
        }
      });
    }
  });
}
