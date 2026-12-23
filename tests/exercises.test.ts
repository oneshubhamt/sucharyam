/**
 * Every exercise in the library, held to what it says of itself (PLAN §10, "One library"): its words and
 * sources, who checked it, and, played through by each of the figure's people, that it stays inside its
 * stated ranges, never jumps, and keeps its balance where nothing holds it.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { BODIES } from '../content/bodies.ts';
import { EXERCISES } from '../content/exercises.ts';
import { BONES, PEOPLE } from '../content/figure/people.ts';
import { SHOWINGS } from '../content/figure/showings.ts';
import { NORMAL_RANGES } from '../content/joints.ts';
import { MUSCLES } from '../content/muscles.ts';
import { exerciseOf } from '../source/app/library.ts';
import { personOf, posePerson, readParts, type Person } from '../source/core/motion/person.ts';
import { jointAt, legAngles, type Frame } from '../source/core/motion/skeleton.ts';
import { momentAt, readTrack } from '../source/core/motion/showing.ts';
import { add, apply, back, compose, degrees, length, mixVec, NONE, scale, subtract, type Turn, type Vec } from '../source/core/motion/space.ts';
import { mayBePrescribed, type Exercise, type Range } from '../source/domain/exercise.ts';
import { PERSON_IDS, type PersonId } from '../source/domain/figure-person.ts';
import { SIDES, type JointAngle, type JointId } from '../source/domain/figure.ts';
import { MUSCLE_IDS } from '../source/domain/muscles.ts';

const EVERY = EXERCISES.flat();
/** A fiftieth of a second, and a degree and a half: finer than anyone sees. */
const STEP = 0.02;
const SLACK = 1.5;
/** No joint of a slow exercise moves faster, in centimetres a second: a jump shows as far more. */
const FASTEST = 90;
const MOVEMENTS = new Map(Object.entries(SHOWINGS));
/** What people rest on: how high it is, and how far a body with its clothes may be from it, in centimetres. A mattress gives, and cloth and thumbs are lost in it. */
const FLOOR = { high: 0, gives: 0.5 } as const;
const BED = { high: 42, gives: 5.5 } as const;

function readPerson(id: PersonId): Person {
  const { buffer } = Uint8Array.from(fs.readFileSync(new URL(`../content/figure/${id}.bin`, import.meta.url)));
  return personOf(id, PEOPLE[id], BONES, BODIES[id.startsWith('female') ? 'female' : 'male'], readParts(buffer, PEOPLE[id].parts));
}
const people = new Map(PERSON_IDS.map((id) => [id, readPerson(id)]));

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
    [MOVEMENTS.has(movement), 'no movement shows it'],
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

  it('keeps an exercise nobody has checked out of plans, and refuses one without a source', () => {
    const [exercise] = EVERY;
    assert.ok(exercise !== undefined);
    assert.equal(mayBePrescribed({ ...exercise, checked: null }), false);
    assert.equal(mayBePrescribed({ ...exercise, checked: { by: 'A physiotherapist', on: '2026-12-22' } }), true);
    assert.deepEqual(faultsOf({ ...exercise, sources: [] }), ['it has no source']);
    assert.deepEqual(faultsOf({ ...exercise, movement: 'no-such-movement' }), ['no movement shows it']);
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

const JOINTS: readonly JointId[] = ['head', ...SIDES.flatMap((side) => (['hip', 'knee', 'ankle', 'shoulder', 'elbow', 'wrist'] as const).map((joint): JointId => `${side}.${joint}`))];
/** How far one part of the trunk is bent forward on another, in degrees. */
function bentOn(from: Turn, to: Turn): number {
  const turn = compose(back(from), to);
  return degrees(Math.atan2(turn[2][1], turn[1][1]));
}
/** The angles of one moment that ranges are stated for: the trunk's, and one leg's. */
function anglesOf(frame: Frame, side: 'left' | 'right'): readonly (readonly [string, number])[] {
  const { pelvis, chest, head } = frame.trunk.turn;
  return [['spine.flex', bentOn(pelvis, chest)], ['neck.flex', bentOn(chest, head)], ...Object.entries(legAngles(frame, side))];
}

for (const exercise of EVERY) {
  describe(`${exercise.id}, version ${String(exercise.version)}, as each person does it`, async () => {
    const shown = await MOVEMENTS.get(exercise.movement)?.();
    assert.ok(shown !== undefined);
    for (const id of PERSON_IDS) {
      const showing = shown[id];
      const track = readTrack(showing.track);
      const person = people.get(id);
      assert.ok(person !== undefined);
      const { body } = person;
      const moments = Array.from({ length: Math.ceil(showing.seconds / STEP) }, (_, index) => momentAt(track, showing.rate, body, index * STEP));
      const frames = moments.map(({ frame }) => frame);

      it(`stays inside its own ranges and every joint's normal ones: ${id}`, () => {
        const stated = ranges(exercise.how.ranges);
        const normal = ranges(NORMAL_RANGES);
        for (const frame of frames) {
          for (const side of SIDES) {
            for (const [joint, value] of anglesOf(frame, side)) {
              for (const range of [showing.works.includes(side) ? stated.get(joint) : undefined, normal.get(joint)]) {
                if (range !== undefined) assert.ok(value >= range[0] - SLACK && value <= range[1] + SLACK, `${side} ${joint} is ${value.toFixed(1)}`);
              }
            }
          }
        }
      });

      it(`never jumps, and its end joins its start: ${id}`, () => {
        for (const [index, frame] of frames.entries()) {
          const next = frames[(index + 1) % frames.length] ?? frame;
          for (const joint of JOINTS) {
            const speed = length(subtract(jointAt(next, joint), jointAt(frame, joint))) / STEP;
            assert.ok(speed < FASTEST, `${joint} moves at ${speed.toFixed(0)} cm a second, ${(index * STEP).toFixed(2)} s in`);
          }
        }
      });

      it(`rests on the floor or the bed, neither above it nor through it: ${id}`, () => {
        const { skin, trousers } = person.parts;
        const { high, gives } = exercise.position === 'lying' ? BED : FLOOR;
        for (const { frame, small } of moments.filter((_, index) => index % 40 === 0)) {
          const posed = posePerson(person, frame, small);
          let lowest = Infinity;
          for (const part of [skin, trousers]) for (let point = 0; point < part.positions.length / 3; point += 7) lowest = Math.min(lowest, posed.point(part, point)[1]);
          assert.ok(Math.abs(lowest - high) < gives, `its lowest point is ${(lowest - high).toFixed(1)} cm from what holds it`);
        }
      });

      if (exercise.id === 'sit-to-stand') {
        it(`keeps its weight over its feet whenever it is off the seat: ${id}`, () => {
          const seated = Math.min(...frames.map((frame) => frame.trunk.at.pelvis[1]));
          const risen = frames.filter((frame) => frame.trunk.at.pelvis[1] > seated + 3);
          assert.ok(risen.length > 0 && risen.length < frames.length);
          for (const frame of risen) {
            const heel = frame.legs.left.at.ankle[2] - body.foot * 0.2;
            const middle = balanceOf(frame)[2];
            assert.ok(middle > heel && middle < heel + body.foot, `${(middle - heel).toFixed(1)} cm from the heel`);
          }
        });
      }
    }
  });
}
