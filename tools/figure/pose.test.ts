import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { aboutY, compose, length, subtract, type Vec } from '../../source/core/motion/space.ts';
import type { Body } from '../../source/domain/figure.ts';
import { ANGLE_IDS, armAngles, fullPose, legAngles, placeFigure } from './pose.ts';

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

const close = (a: number, b: number, within = 1e-6): void => {
  assert.ok(Math.abs(a - b) <= within, `${String(a)} is not ${String(b)}`);
};
const same = (a: Vec, b: Vec, within = 1e-6): void => {
  close(length(subtract(a, b)), 0, within);
};

describe('a pose', () => {
  it('fills a written pose: standing where nothing is said, a side by itself over both', () => {
    const pose = fullPose({ both: { 'knee.flex': 20 }, left: { 'knee.flex': 40 }, middle: { 'neck.flex': 5 } });
    assert.equal(Object.keys(pose).length, ANGLE_IDS.length);
    assert.deepEqual([pose['left.knee.flex'], pose['right.knee.flex'], pose['neck.flex'], pose['left.elbow.flex']], [40, 20, 5, 0]);
  });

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

  it("reads back an arm's, each joint's by itself, whichever way the body lies", () => {
    for (const given of [{ 'shoulder.flex': 70 }, { 'shoulder.abduct': 90, 'shoulder.rotate': 40 }, { 'elbow.flex': 95, 'forearm.turn': -60 }, { 'wrist.flex': -60 }, { 'wrist.side': 12 }]) {
      for (const side of ['left', 'right'] as const) {
        const angles = new Map(Object.entries(armAngles(placeFigure(BODY, fullPose({ middle: { 'pelvis.lean': -90, 'spine.turn': 20 }, [side]: given })), side)));
        for (const [name, value] of angles) close(value, new Map(Object.entries(given)).get(name) ?? 0);
      }
    }
  });

  it('tells a hand that is twisted on its forearm from one that is bent, both at once too', () => {
    const frame = placeFigure(BODY, fullPose({ left: { 'wrist.flex': -50, 'forearm.turn': 30 } }));
    const { left } = frame.arms;
    // The forearm turned back by itself, the hand left where it is.
    const wrung = { ...frame, arms: { ...frame.arms, left: { ...left, turn: { ...left.turn, forearm: compose(left.turn.forearm, aboutY(-25)) } } } };
    close(armAngles(wrung, 'left')['wrist.twist'], 25);
    close(armAngles(wrung, 'left')['forearm.turn'], 5);
    close(Math.hypot(armAngles(wrung, 'left')['wrist.flex'], armAngles(wrung, 'left')['wrist.side']), 50);
  });

  it('measures a shoulder steadily where the arm is straight out to the side', () => {
    // Out there, bending the shoulder forward only turns the arm about its own length.
    for (const flex of [-20, -1, 0, 1, 20]) {
      const angles = armAngles(placeFigure(BODY, fullPose({ left: { 'shoulder.flex': flex, 'shoulder.abduct': 89.9 } })), 'left');
      close(angles['shoulder.abduct'], 90, 0.5);
      close(Math.abs(angles['shoulder.rotate']), Math.abs(flex), 0.5);
    }
  });
});
