/**
 * The charts' geometry (PLAN §12), honest about numbers (PLAN §4): a missing value is a gap, never a
 * zero; bars start from zero; a ring past its target says so; a band shows ranges, not a verdict.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type Box, barGeometry, bandGeometry, columns, fittedTicks, heatLevel, heatmapCells, lineGeometry, niceCeiling, ringArc, scale, topOf } from './geometry.ts';

const BOX: Box = { width: 110, height: 60, top: 10, right: 5, bottom: 10, left: 5 };
const moves = (path: string): number => (path.match(/M/gu) ?? []).length;

describe('chart geometry', () => {
  it('maps a domain onto a range, and a single value onto its start', () => {
    const y = scale([0, 10], [50, 10]);
    assert.equal(y(0), 50);
    assert.equal(y(10), 10);
    assert.equal(y(5), 30);
    assert.equal(scale([3, 3], [7, 9])(100), 7);
  });

  it('rounds the top of a scale up to a nice number', () => {
    for (const [value, nice] of [[0, 1], [-4, 1], [Number.NaN, 1], [1, 1], [1.2, 2], [2, 2], [2.1, 2.5], [3, 5], [7, 10], [10, 10], [11, 20], [240, 250], [1801, 2000], [0.03, 0.05]] as const) {
      assert.equal(niceCeiling(value), nice, String(value));
    }
  });

  it('puts the target under the top of the scale, and ignores what is missing', () => {
    assert.equal(topOf([1, null, 3]), 5);
    assert.equal(topOf([1, 2], 8), 10);
    assert.equal(topOf([null, null]), 1);
  });

  it('spaces places evenly across the inside of the box, and centres a single one', () => {
    assert.deepEqual(columns(3, BOX), [5, 55, 105]);
    assert.deepEqual(columns(1, BOX), [55]);
  });

  it('breaks a line where a value is missing, rather than drawing it at zero', () => {
    const whole = lineGeometry([1, 2, 3, 4], BOX);
    assert.equal(moves(whole.line), 1);
    const broken = lineGeometry([1, 2, null, 4, 5], BOX);
    assert.equal(moves(broken.line), 2, 'two runs');
    assert.deepEqual(broken.points.map((point) => point.index), [0, 1, 3, 4], 'no point for the gap');
    assert.ok(broken.points.every((point) => point.y < BOX.height - BOX.bottom), 'nothing sits on the baseline');
    assert.equal(moves(broken.area), 2, 'each run filled on its own');
  });

  it('draws a lone value as a point, with no area under it', () => {
    const lone = lineGeometry([null, 3, null], BOX);
    assert.equal(lone.points.length, 1);
    assert.equal(lone.area, '');
  });

  it('scales a line of amounts from zero to its target when the target is higher than every value', () => {
    const line = lineGeometry([2, 4], BOX, { target: 20 });
    assert.deepEqual(line.ticks, [0, 10, 20]);
    assert.equal(line.points[1]?.y, 42, 'four of twenty is a fifth of the way from the baseline at 50 to the top at 10');
  });

  it('fits the scale of a measure around its values and target, so a change in weight shows', () => {
    const line = lineGeometry([61.2, 60.6, null, 58.7], BOX, { target: 58, fromZero: false });
    assert.deepEqual(line.ticks, [58, 60, 62]);
    assert.equal(line.bottom, 58);
    assert.equal(line.top, 62);
    assert.ok(line.points.every((point) => point.y > BOX.top && point.y < BOX.height - BOX.bottom), 'every value inside the scale');
    const [first, last] = [line.points.at(0), line.points.at(-1)];
    assert.ok(first !== undefined && last !== undefined && last.y - first.y > 20, 'two and a half kilograms is a third of the height');
  });

  it('marks a fitted scale with at least three nice steps that cover every value', () => {
    for (const [low, high, ticks] of [[58.7, 62, [58, 60, 62]], [4200, 8100, [4000, 6000, 8000, 10000]], [3, 3, [2, 3, 4]], [0.2, 0.9, [0, 0.5, 1]]] as const) {
      assert.deepEqual(fittedTicks(low, high), ticks, `${String(low)}–${String(high)}`);
    }
  });

  it('stands bars on zero, leaves a missing slot empty, and never draws a negative bar', () => {
    const { bars, top } = barGeometry([5, null, 10, -3], BOX);
    assert.equal(top, 10);
    assert.deepEqual(bars.map((bar) => bar.index), [0, 2, 3]);
    for (const bar of bars) assert.equal(bar.y + bar.height, 50, `bar ${String(bar.index)} stands on the baseline`);
    assert.equal(bars[0]?.height, 20);
    assert.equal(bars[1]?.height, 40);
    assert.equal(bars[2]?.height, 0);
    const first = bars.at(0);
    const second = bars.at(1);
    assert.ok(first !== undefined && second !== undefined && first.x + first.width < second.x, 'bars do not touch');
  });

  it('fills a ring from twelve o’clock, to the end and no further, and says when the target was passed', () => {
    assert.deepEqual(ringArc(0, 10, 50, 40), { path: '', filled: 0, over: false });
    assert.equal(ringArc(5, 0, 50, 40).filled, 0, 'no target, nothing filled');
    const half = ringArc(5, 10, 50, 40);
    assert.equal(half.filled, 0.5);
    assert.match(half.path, /^M50 10A40 40 0 0 1 50 90$/u);
    assert.match(ringArc(7.5, 10, 50, 40).path, / 0 1 1 /u, 'past half, the large arc');
    const full = ringArc(10, 10, 50, 40);
    assert.equal(full.filled, 1);
    assert.equal(full.over, false);
    const over = ringArc(14, 10, 50, 40);
    assert.equal(over.filled, 1);
    assert.equal(over.over, true);
  });

  it('lays a nutrient band from below the average need to above the upper limit, and places the value', () => {
    const ranges = { ear: 40, rda: 60, ul: 100 };
    const band = bandGeometry(ranges, 70, 250);
    assert.deepEqual(band.segments.map((segment) => segment.kind), ['low', 'mid', 'good', 'over']);
    assert.equal(band.max, 125);
    assert.equal(band.kind, 'good');
    assert.equal(band.marker, 140);
    const widths = band.segments.reduce((sum, segment) => sum + segment.width, 0);
    assert.equal(widths, 250, 'the segments fill the band');
    for (const [value, kind] of [[0, 'low'], [39.9, 'low'], [40, 'mid'], [59.9, 'mid'], [60, 'good'], [100, 'good'], [100.1, 'over'], [999, 'over']] as const) {
      assert.equal(bandGeometry(ranges, value, 250).kind, kind, String(value));
    }
    assert.equal(bandGeometry(ranges, 999, 250).marker, 250, 'a value off the end sits at the end');
  });

  it('leaves out the "too much" segment where there is no upper limit, and the marker where there is no value', () => {
    const band = bandGeometry({ ear: 10, rda: 20 }, null, 300);
    assert.deepEqual(band.segments.map((segment) => segment.kind), ['low', 'mid', 'good']);
    assert.equal(band.max, 30);
    assert.equal(band.marker, null);
    assert.equal(band.kind, null);
    assert.equal(bandGeometry({ ear: 10, rda: 20 }, 1000, 300).kind, 'good', 'no limit, nothing is too much');
  });

  it('grids a heatmap by week and day, clamps levels to 0–4, and keeps days to come empty', () => {
    const cells = heatmapCells([[0, 2, 9], [-1, 3.6, null]], 10, 2);
    assert.equal(cells.length, 6);
    assert.deepEqual(cells.map((cell) => cell.level), [0, 2, 4, 0, 4, null]);
    assert.deepEqual(cells.map((cell) => [cell.x, cell.y]), [[0, 0], [0, 12], [0, 24], [12, 0], [12, 12], [12, 24]]);
  });

  it('gives nothing level 0, anything at all at least 1, and the most level 4', () => {
    assert.equal(heatLevel(0, 10), 0);
    assert.equal(heatLevel(5, 0), 0);
    assert.equal(heatLevel(Number.NaN, 10), 0);
    assert.equal(heatLevel(0.1, 10), 1);
    assert.equal(heatLevel(5, 10), 2);
    assert.equal(heatLevel(7.6, 10), 4);
    assert.equal(heatLevel(10, 10), 4);
    assert.equal(heatLevel(20, 10), 4);
  });
});
