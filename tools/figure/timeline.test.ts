import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { KeyPose } from '../../content/movements/movement.ts';
import { fullPose } from './pose.ts';
import { poseAt, timelineOf } from './timeline.ts';

const BEND = { both: { 'hip.flex': 60, 'knee.flex': 80, 'ankle.flex': 20 } } as const;
const SQUAT: readonly KeyPose[] = [
  { name: 'up', travel: 1, hold: 1, effort: 0, pose: { both: { 'hip.abduct': 6 } } },
  { name: 'half', travel: 1, hold: 0, effort: 1, pose: { both: { 'hip.flex': 30, 'knee.flex': 50, 'ankle.flex': 15, 'hip.abduct': 6 } } },
  { name: 'down', travel: 1, hold: 0.5, effort: 1, pose: { ...BEND, middle: { 'pelvis.tilt': 0 } } },
];

const close = (a: number, b: number, within = 1e-6): void => {
  assert.ok(Math.abs(a - b) <= within, `${String(a)} is not ${String(b)}`);
};
describe('a movement in time', () => {
  const timeline = timelineOf(SQUAT.map((key) => ({ ...key, pose: fullPose(key.pose) })));
  const knee = (at: number): number => poseAt(timeline, at)['left.knee.flex'];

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
