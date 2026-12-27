import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NONE, add, cross, dot, subtract, type Vec } from './space.ts';
import { freeRuns, longOf, strapMesh } from './strap.ts';

const place = (on?: 'left.hand' | 'left.foot') => ({ ...(on !== undefined && { on }), at: NONE, across: [0, 1, 0], wide: 3 }) as const;

describe('a strap', () => {
  it('is closed at both ends, and faces outward all over', () => {
    const { positions, triangles } = strapMesh(3);
    // The rings one after another, ten centimetres apart, as the renderer would set them.
    const at = (index: number): Vec => [positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, Math.floor(index / (positions.length / 9)) * 10];
    let volume = 0;
    let turned: Vec = NONE;
    for (let first = 0; first < triangles.length; first += 3) {
      const [a, b, c] = [at(triangles[first] ?? 0), at(triangles[first + 1] ?? 0), at(triangles[first + 2] ?? 0)];
      volume += dot(a, cross(b, c)) / 6;
      turned = add(turned, cross(subtract(b, a), subtract(c, a)));
    }
    assert.ok(volume > 0, `it is inside out: ${String(volume)}`);
    // A closed surface faces every way equally.
    for (const way of turned) assert.ok(Math.abs(way) < 1e-3, `it is open: ${turned.join()}`);
  });

  it('runs free wherever it goes from one thing to another', () => {
    assert.deepEqual(freeRuns({ points: [place('left.hand'), place('left.hand'), place('left.foot'), place('left.foot'), place()] }), [2, 4]);
    assert.equal(longOf([[0, 0, 0], [3, 4, 0], [3, 4, 2]]), 7);
  });
});
