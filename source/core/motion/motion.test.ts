import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BEHIND, FRONT, eyeAt, viewBetween } from './camera.ts';
import { LEVEL, about, aboutX, aboutY, apply, back, between, carry, compose, degrees, dot, length, subtract, unit, type Turn, type Vec } from './space.ts';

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
