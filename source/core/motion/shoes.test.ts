import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PERSON_IDS } from '../../domain/figure-person.ts';
import { personFor } from '../../../tools/figure/people.ts';
import { SOLE, shoesOf } from './shoes.ts';

describe('the shoes', () => {
  for (const id of PERSON_IDS) {
    it(`go round the whole foot, with a sole under it, and are closed: ${id}`, () => {
      const person = personFor(id);
      const { positions, triangles, boneIds, boneWeights } = shoesOf(person);
      const points = Array.from({ length: positions.length / 3 }, (_, index) => positions.subarray(index * 3, index * 3 + 3));
      assert.ok(positions.every(Number.isFinite));
      assert.equal(boneIds.length, points.length * 4);
      assert.ok(points.every((_, index) => boneWeights.subarray(index * 4, index * 4 + 4).reduce((sum, weight) => sum + weight, 0) > 250), 'every point is carried');
      assert.ok(Math.max(...triangles) < points.length);
      const { positions: bare } = person.parts.skin;
      const foot = Array.from({ length: bare.length / 3 }, (_, index) => bare.subarray(index * 3, index * 3 + 3)).filter(([, y = 0]) => y < 7);
      for (const which of [0, 2]) {
        const [shoes, feet] = [points, foot].map((all) => all.map((point) => point[which] ?? 0));
        assert.ok(Math.min(...(shoes ?? [])) < Math.min(...(feet ?? [])) && Math.max(...(shoes ?? [])) > Math.max(...(feet ?? [])), 'no toe or heel sticks out');
      }
      const lowest = Math.min(...points.map(([, y = 0]) => y));
      assert.ok(Math.abs(lowest + SOLE) < 0.01, `the sole is ${String(-lowest)} cm thick`);
    });
  }
});
