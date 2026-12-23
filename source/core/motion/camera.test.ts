import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FREE, cameraBetween, homeOf, isHome, keptWithin, moved, turned, turnedBy, zoomed } from './camera.ts';
import type { Freedom } from '../../domain/figure-showing.ts';

const home = homeOf({ yaw: -60, pitch: 15 });
const near = (actual: number, expected: number): void => assert.ok(Math.abs(actual - expected) < 1e-9, `${String(actual)} is not ${String(expected)}`);

describe('the camera someone moves', () => {
  it('never goes under the floor, over the top, too near, too far, or off the figure', () => {
    assert.equal(turned(home, 0, 9, FREE).pitch, 62);
    assert.equal(turned(home, 0, -9, FREE).pitch, 0);
    assert.equal(zoomed(home, 99, [0, 0], FREE).zoom, 5);
    assert.equal(zoomed(home, 0.1, [0, 0], FREE).zoom, 1);
    near(moved(home, 3, 3, FREE).x, 0);
    near(moved(zoomed(home, 2, [0, 0], FREE), -9, 0, FREE).x, 0.25);
  });

  it('turns all the way round, unless the exercise holds it back', () => {
    near(turnedBy(home, 200, FREE).yaw, 100);
    const lying: Freedom = { yaw: [-300, -60], pitch: [8, 60] };
    assert.equal(turnedBy({ ...home, yaw: -72 }, -90, lying).yaw, -60);
    assert.equal(turnedBy({ ...home, yaw: -72 }, 400, lying).yaw, -300);
  });

  it('keeps what is under the finger there while it comes nearer', () => {
    const at = [0.2, -0.1] as const;
    const closer = zoomed(home, 2, at, FREE);
    near(closer.x + at[0] / closer.zoom, at[0]);
    near(closer.y + at[1] / closer.zoom, at[1]);
  });

  it('comes home, and never leaves its freedom on the way', () => {
    const far = keptWithin({ yaw: 170, pitch: 60, zoom: 4, x: 0.3, y: -0.2 }, FREE);
    assert.ok(!isHome(far, home));
    assert.ok(isHome(cameraBetween(far, home, 1, FREE), home));
    const lying: Freedom = { yaw: [-300, -60], pitch: [8, 60] };
    for (let t = 0; t <= 1; t += 0.05) {
      const { yaw } = cameraBetween({ ...home, yaw: -290, pitch: 20 }, { ...home, yaw: -72, pitch: 20 }, t, lying);
      assert.ok(yaw >= -300 && yaw <= -60);
    }
  });
});
