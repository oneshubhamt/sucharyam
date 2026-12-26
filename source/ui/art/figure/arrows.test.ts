import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bentThrough, outlineOf, type Spot } from './arrows.ts';

const [FROM, TO]: readonly [Spot, Spot] = [[0, 0], [100, 0]];
const middleOf = (outline: readonly Spot[]): number => {
  const near = outline.filter(([x]) => x > 35 && x < 65);
  return near.reduce((sum, [, y]) => sum + y, 0) / near.length;
};

describe('an arrow', () => {
  it('ends at its tip, and is widest at its head and narrowest at its tail', () => {
    const outline = outlineOf(FROM, TO, 0, 1);
    assert.equal(Math.max(...outline.map(([x]) => x)), 100);
    const wideAt = (least: number, most: number): number => Math.max(...outline.filter(([x]) => x >= least && x <= most).map(([, y]) => Math.abs(y)));
    assert.ok(wideAt(0, 10) < wideAt(60, 85), 'it swells towards its head');
    assert.ok(wideAt(60, 85) < wideAt(85, 100) / 2, 'the head stands out');
  });

  it('is the same on both sides when it is straight', () => {
    const outline = outlineOf(FROM, TO, 0, 1);
    for (const [x, y] of outline) assert.ok(outline.some(([otherX, otherY]) => Math.hypot(otherX - x, otherY + y) < 1e-9), `nothing faces ${String(x)}, ${String(y)}`);
  });

  it('bends to the side its joint travels by, and turns with the picture in a mirror', () => {
    const way: readonly [Spot, Spot, Spot] = [[0, 0], [50, 10], [100, 0]];
    const bent = bentThrough(way, 20);
    assert.ok(Math.abs(bent - 0.1) < 1e-9);
    assert.ok(Math.abs(middleOf(outlineOf(FROM, TO, bent, 1)) - 10) < 1.5, 'it runs where the joint does');
    assert.equal(bentThrough([[0, 0], [-50, 10], [-100, 0]], 20), -bent);
  });

  it('stays straight beside a joint that hardly moves, and never curls', () => {
    assert.equal(bentThrough([[0, 0], [2, 9], [4, 0]], 20), 0);
    assert.ok(Math.abs(bentThrough([[0, 0], [50, 80], [100, 0]], 20)) <= 0.15);
  });
});
