/** A stored movement read back and played (`showing.ts`), and the furniture's shapes (`furniture.ts`). */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BODIES } from '../../../content/bodies.ts';
import type { Shape } from '../../domain/figure-showing.ts';
import { framed, framedBy, homeOf, pictured } from './camera.ts';
import { meshOf } from './furniture.ts';
import { FINE, MOMENT_SIZE, WHOLE, momentAt, readTrack } from './showing.ts';
import { aboutX, apply, cross, dot, length, subtract, type Vec } from './space.ts';

const TURNS = MOMENT_SIZE - 13;
const pointAt = (list: Float32Array, index: number): Vec => [list[index * 3] ?? Number.NaN, list[index * 3 + 1] ?? Number.NaN, list[index * 3 + 2] ?? Number.NaN];
/** A moment with every segment tilted forward by `tilt` degrees, the hips `up` and what is carried `along`. */
function moment(tilt: number, up: number, along: number, way: 1 | -1 = 1): number[] {
  const half = (tilt * Math.PI) / 360;
  const turn = [Math.sin(half), 0, 0, Math.cos(half)].map((value) => Math.round(value * WHOLE * way) + 0);
  return [...Array.from({ length: TURNS / 4 }, () => turn).flat(), 0, up * FINE, 0, WHOLE / 2, 0, 0, 10 * FINE, WHOLE, 0, WHOLE / 2, 0, along * FINE, 0];
}
/** As the tools store a movement: number by number, each as its change from the moment before. */
const stored = (moments: readonly (readonly number[])[]): string =>
  Array.from({ length: MOMENT_SIZE }, (_, which) => moments.map((now, index) => (now[which] ?? 0) - (moments[index - 1]?.[which] ?? 0))).flat().join(' ');

describe('a stored movement', () => {
  const moments = [moment(0, 80, 0), moment(20, 90, 6, -1)];
  const track = readTrack(stored(moments));

  it('reads back as it was written, and refuses part of a moment', () => {
    assert.deepEqual([...track], moments.flat());
    assert.throws(() => readTrack('1 2 3'), /whole moments/u);
    assert.throws(() => readTrack(stored(moments).replace(/\d+$/u, 'x')), /whole moments/u);
  });

  it('plays between its moments the short way round, and starts again at its end', () => {
    const middle = momentAt(track, 1, BODIES.female, 0.5);
    assert.ok(Math.abs(middle.frame.trunk.at.pelvis[1] - 85) < 0.01);
    for (const point of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const) {
      assert.ok(length(subtract(apply(middle.frame.trunk.turn.chest, point), apply(aboutX(10), point))) < 0.001);
    }
    assert.deepEqual([middle.small.grip.left, middle.small.toes.right, middle.warmth, middle.carried[0]], [1, 10, { left: [1, 0], right: [0.5, 0] }, 3]);
    const again = momentAt(track, 1, BODIES.female, 2.5);
    assert.deepEqual(again.frame, middle.frame);
  });
});

describe("the furniture's shapes", () => {
  const shapes: readonly Shape[] = [
    { is: 'box', at: [0, 5, 0], size: [20, 10, 30], round: 2 },
    { is: 'box', at: [0, 5, 0], size: [20, 10, 30], round: 2, tipped: 30 },
    { is: 'rod', from: [0, 0, 0], to: [0, 40, 3], radius: 2, end: 1.5 },
    { is: 'pillow', at: [0, 50, 0], half: [30, 5, 20], dent: [0, 0, 1.5, 12] },
    { is: 'seam', at: [0, 50, 0], half: [30, 5, 20] },
    { is: 'roll', at: [0, 5, 0], half: 20, radius: 5 },
    { is: 'spiral', at: [0, 5, 0], half: 20, radius: 5, end: -1 },
  ];
  for (const shape of shapes) {
    it(`faces outward everywhere: a ${shape.is}${'tipped' in shape ? ', tipped' : ''}`, () => {
      const { positions, normals, triangles } = meshOf(shape);
      for (let index = 0; index < positions.length / 3; index += 1) assert.ok(Math.abs(length(pointAt(normals, index)) - 1) < 1e-4, 'a direction of length one');
      let volume = 0;
      for (let index = 0; index < triangles.length; index += 3) {
        const corner = (which: number): Vec => pointAt(positions, triangles[index + which] ?? 0);
        volume += dot(corner(0), cross(corner(1), corner(2))) / 6;
      }
      assert.ok(volume > 0, 'its corners run the way that shows its outside');
    });
  }
});

describe('the picture', () => {
  const corners: readonly Vec[] = [[-50, 0, 0], [50, 0, 0], [0, 160, 0]];
  it('holds every point, whichever way it is shaped', () => {
    const upright = framed(corners, { yaw: 0, pitch: 0 }, 2, 1);
    assert.deepEqual([upright.center, upright.tall], [[0, 80, 0], 160]);
    assert.equal(framed(corners, { yaw: 0, pitch: 0 }, 0.5, 1).tall, 200);
  });
  const middle = (aspect: number, clear: number): number => framed(corners, { yaw: 0, pitch: 0 }, aspect, 1, clear).center[0];
  it('keeps a part of its side clear, as far as there is room on the other', () => {
    assert.equal(middle(2, 0.25), 0, 'a quarter of 320 cm is free already');
    assert.equal(middle(2, 0.4), 18);
    assert.equal(middle(2, -0.4), -18);
    assert.equal(middle(1, 0.4), 30, 'no further than the other side has room');
    assert.equal(middle(0.5, 0.4), 0, 'it fills the width: nowhere to go');
  });
  it('comes nearer and goes aside with the camera, the other way round in a mirror', () => {
    const whole = framed(corners, { yaw: 0, pitch: 0 }, 1, 1);
    const camera = { ...homeOf({ yaw: 0, pitch: 0 }), zoom: 2, x: 0.25, y: 0.25 };
    assert.deepEqual(framedBy(whole, camera, 1, false), { center: [40, 40, 0], tall: 80 });
    assert.equal(framedBy(whole, camera, 1, true).center[0], -40);
  });
  it('knows where a point is in it', () => {
    const whole = framed(corners, { yaw: 0, pitch: 0 }, 1, 1);
    assert.deepEqual(pictured([40, 120, 0], { yaw: 0, pitch: 0 }, whole, false), [0.25, -0.25]);
    assert.equal(pictured([40, 120, 0], { yaw: 0, pitch: 0 }, whole, true)[0], -0.25);
  });
});
