import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Body, Motion } from '../../domain/figure.ts';
import { BEHIND, FRONT, eyeAt, viewBetween } from './camera.ts';
import { legAngles, placeFigure } from './skeleton.ts';
import { LEVEL, about, aboutX, aboutY, apply, back, between, carry, compose, degrees, dot, length, subtract, unit, type Turn, type Vec } from './space.ts';
import { ANGLE_IDS, fullPose, poseAt, timelineOf } from './timeline.ts';

const BODY: Body = {
  id: 'female',
  height: 160,
  hipHalf: 9,
  kneeInward: 3,
  thigh: 40,
  shank: 40,
  ankleHeight: 6,
  foot: 24,
  pelvis: 12,
  waist: 16,
  chest: 20,
  neck: 9,
  head: 18,
  shoulderHalf: 16,
  shoulderDrop: 6,
  upperArm: 30,
  forearm: 24,
  hand: 17,
};

const BEND = { both: { 'hip.flex': 60, 'knee.flex': 80, 'ankle.flex': 20 } } as const;
const SQUAT: Motion = {
  keys: [
    { name: 'up', travel: 1, hold: 1, pose: { both: { 'hip.abduct': 6 } } },
    { name: 'half', travel: 1, hold: 0, pose: { both: { 'hip.flex': 30, 'knee.flex': 50, 'ankle.flex': 15, 'hip.abduct': 6 } } },
    { name: 'down', travel: 1, hold: 0.5, pose: { ...BEND, middle: { 'pelvis.tilt': 0 } } },
  ],
  view: FRONT,
  stills: [0, 2],
};

const close = (a: number, b: number, within = 1e-6): void => {
  assert.ok(Math.abs(a - b) <= within, `${String(a)} is not ${String(b)}`);
};
const same = (a: Vec, b: Vec, within = 1e-6): void => {
  close(length(subtract(a, b)), 0, within);
};
const sameTurn = (a: Turn, b: Turn): void => {
  a.forEach((row, index) => {
    same(row, b[index] ?? [9, 9, 9]);
  });
};

describe('turning in space', () => {
  it('composes, undoes and shares out a rotation', () => {
    const turn = compose(aboutY(30), aboutX(50));
    sameTurn(compose(back(turn), turn), LEVEL);
    sameTurn(between(LEVEL, aboutX(80), 0.25), aboutX(20));
    sameTurn(between(aboutY(10), turn, 1), turn);
  });

  it('carries one direction onto another by the smallest turn', () => {
    const [from, to]: [Vec, Vec] = [unit([1, 2, 3]), unit([-2, 0.5, 1])];
    same(apply(carry(from, to), from), to);
    sameTurn(carry(from, from), LEVEL);
    same(apply(about([0, 1, 0], Math.PI / 2), [0, 0, 1]), [1, 0, 0]);
  });
});

describe('a movement in time', () => {
  const timeline = timelineOf(SQUAT);
  const knee = (at: number): number => poseAt(timeline, at)['left.knee.flex'];

  it('fills a written pose: standing where nothing is said, a side by itself over both', () => {
    const pose = fullPose({ both: { 'knee.flex': 20 }, left: { 'knee.flex': 40 }, middle: { 'neck.flex': 5 } });
    assert.equal(Object.keys(pose).length, ANGLE_IDS.length);
    assert.deepEqual([pose['left.knee.flex'], pose['right.knee.flex'], pose['neck.flex'], pose['left.elbow.flex']], [40, 20, 5, 0]);
  });

  it('holds, passes through, and comes round again', () => {
    assert.equal(timeline.seconds, 4.5);
    assert.deepEqual(timeline.stops.map(({ from }) => from), [0, 2, 3]);
    assert.equal(poseAt(timeline, 0.7)['left.knee.flex'], 0);
    close(poseAt(timeline, 2)['left.knee.flex'], 50);
    assert.equal(poseAt(timeline, 3.2)['left.knee.flex'], 80);
    close(poseAt(timeline, 1.3)['left.hip.flex'], poseAt(timeline, 1.3 + 2 * timeline.seconds)['left.hip.flex']);
  });

  it('never passes beyond the key poses, nor jumps, and does not stop at one it passes through', () => {
    for (let at = 0; at < timeline.seconds; at += 0.01) {
      assert.ok(knee(at) >= -1e-9 && knee(at) <= 80 + 1e-9, String(at));
      assert.ok(Math.abs(knee(at + 0.01) - knee(at)) < 1.6, `jumps at ${String(at)}`);
      if (at > 1 && at < 2.98) assert.ok(knee(at + 0.01) > knee(at), `turns back at ${String(at)}`);
    }
    assert.ok((knee(2.01) - knee(1.99)) / 0.02 > 20, 'flows through the middle pose');
    assert.ok(Math.abs(knee(3.51) - knee(3.5)) / 0.01 < 5, 'leaves a held pose gently');
  });
});

describe('the skeleton', () => {
  it('stands upright with every angle at 0, both sides alike', () => {
    const { trunk, legs, arms } = placeFigure(BODY, fullPose({}));
    same(trunk.at.neck, [0, 48, 0]);
    same(legs.left.at.knee, [6, -40, 0]);
    same(legs.left.at.ankle, [6, -80, 0]);
    same(arms.right.at.wrist, [-16, 48 - 6 - 54, 0]);
    for (const at of [legs.right.at.ankle, arms.left.at.wrist]) assert.ok(Math.abs(at[0]) > 0);
  });

  it('bends each joint the way a physiotherapist measures it', () => {
    const { trunk, legs, arms } = placeFigure(BODY, fullPose({ middle: { 'spine.flex': 40 }, left: { 'hip.flex': 90, 'knee.flex': 90, 'shoulder.flex': 90 }, right: { 'hip.abduct': 30, 'elbow.flex': 90 } }));
    assert.ok(trunk.at.neck[2] > 10, 'the spine bends forward');
    close(legs.left.at.knee[2], 40);
    same(subtract(legs.left.at.ankle, legs.left.at.knee), [0, -40, 0]);
    assert.ok(legs.right.at.ankle[0] < -9 - 30, 'the right leg goes out to the right');
    assert.ok(arms.left.at.elbow[2] > trunk.at.neck[2] + 10 && arms.right.at.wrist[2] > arms.right.at.elbow[2] + 10, 'the arm and forearm come forward');
  });

  it('reads back the angles a pose gave', () => {
    const angles = legAngles(placeFigure(BODY, fullPose({ middle: { 'pelvis.tilt': 25, 'pelvis.turn': 40 }, right: { 'hip.flex': 70, 'hip.abduct': 12, 'hip.rotate': 8, 'knee.flex': 95, 'ankle.flex': -15 } })), 'right');
    for (const [name, value] of Object.entries({ 'hip.flex': 70, 'hip.abduct': 12, 'hip.rotate': 8, 'knee.flex': 95, 'ankle.flex': -15 })) close(new Map(Object.entries(angles)).get(name) ?? NaN, value);
  });
});

describe('the camera', () => {
  it('sees the figure\'s left on the right from in front, and its forward side to the right from its own right', () => {
    close(dot(eyeAt(FRONT).right, [1, 0, 0]), 1);
    close(dot(eyeAt({ yaw: -90, pitch: 0 }).right, [0, 0, 1]), 1);
    const { right, top, toward } = eyeAt({ yaw: 30, pitch: 20 });
    for (const [a, b] of [[right, top], [top, toward], [toward, right]] as const) close(dot(a, b), 0);
    assert.ok(top[1] > 0.9 && toward[1] > 0);
  });

  it('travels the shorter way round, from rest to rest', () => {
    const middle = viewBetween({ yaw: 170, pitch: 0 }, { yaw: -170, pitch: 10 }, 0.5);
    close(middle.yaw, 180);
    close(middle.pitch, 5);
    close(viewBetween({ yaw: -170, pitch: 0 }, { yaw: 170, pitch: 0 }, 0.5).yaw, -180);
    assert.deepEqual(viewBetween(FRONT, BEHIND, 0), FRONT);
    close(Math.abs(viewBetween(FRONT, BEHIND, 4).yaw), 180);
    assert.ok(Math.abs(viewBetween(FRONT, BEHIND, 0.05).yaw) < 1);
    close(degrees(Math.PI), 180);
  });
});
