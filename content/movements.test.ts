/** The movements as they are written: inside what joints do, as the physiotherapy review asks, and seen decently. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { homeOf, keptWithin } from '../source/core/motion/camera.ts';
import { fullPose, type Pose } from '../tools/figure/pose.ts';
import { NORMAL_RANGES } from './joints.ts';
import { MOVEMENTS } from './movements.ts';
import type { Movement } from './movements/movement.ts';

const ALL = Object.entries(MOVEMENTS);
const written = (name: string): Movement => {
  const movement = MOVEMENTS[name];
  assert.ok(movement !== undefined, name);
  return movement;
};
const keyOf = (name: string, key: number): Pose => fullPose(written(name).keys[key]?.pose ?? {});
const longest = (name: string): number => Math.max(...written(name).keys.map(({ hold }) => hold));
const between = (value: number, least: number, most: number): void => assert.ok(value >= least && value <= most, `${String(value)} is not from ${String(least)} to ${String(most)}`);

describe('the movements as written', () => {
  it('have key poses inside what joints normally do, and name each once', () => {
    const normal = new Map(Object.entries(NORMAL_RANGES));
    for (const [name, { keys }] of ALL) {
      assert.ok(keys.length >= 2 && new Set(keys.map((key) => key.name)).size === keys.length, name);
      for (const { name: key, pose } of keys) {
        for (const [angle, value] of Object.entries(fullPose(pose))) {
          const [least, most] = normal.get(angle.replace(/^(?:left|right)\./u, '')) ?? [-Infinity, Infinity];
          assert.ok(value >= least && value <= most, `${name}, ${key}: ${angle} is ${String(value)}`);
        }
      }
    }
  });

  it('are held for as long as the review asks', () => {
    const holds = { 'heel-slide': 3, 'straight-leg-raise': 3, 'bridge': 3, 'short-arc-quad': 5, 'heel-raise': 2, 'quad-set': 5 };
    for (const [name, seconds] of Object.entries(holds)) assert.equal(longest(name), seconds, name);
  });

  it('go as far as the review asks', () => {
    assert.equal(written('straight-leg-raise').keys.find(({ lifts }) => lifts)?.lifts?.up, 20);
    between(keyOf('quad-set', 0)['right.knee.flex'], 12, 15);
    between(keyOf('bridge', 0)['right.knee.flex'], 85, 90);
    between(keyOf('side-leg-lift', 0)['left.hip.abduct'], -20, -8);
    between(keyOf('side-leg-lift', 1)['left.hip.abduct'], 0, 30);
    for (const name of ['sit-to-stand', 'sit-to-stand-with-hands']) {
      between(keyOf(name, 0)['right.hip.flex'], 75, 80);
      for (const key of written(name).keys.keys()) between(keyOf(name, key)['spine.flex'], 0, 10);
    }
  });

  it('start from a view inside the turns they allow, and never look at someone lying down from the feet', () => {
    for (const [name, { view, turns, furniture }] of ALL) {
      if (turns !== undefined) {
        const { yaw, pitch } = keptWithin(homeOf(view), turns);
        assert.deepEqual({ yaw, pitch }, view, name);
      }
      if (furniture.is !== 'bed' || furniture.lying !== 'on the back') continue;
      const [from, to] = turns?.yaw ?? [-Infinity, Infinity];
      for (let yaw = -30; yaw <= 30; yaw += 5) assert.ok([-360, 0].every((round) => yaw + round < from || yaw + round > to), `${name} can be seen from ${String(yaw)}`);
    }
  });
});
