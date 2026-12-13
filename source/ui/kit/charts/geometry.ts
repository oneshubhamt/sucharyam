/**
 * The charts' geometry (PLAN §12), pure: from values and a box to coordinates and SVG path data. Kept
 * apart from drawing so it is tested in Node. Honest numbers (PLAN §4): a missing value is a gap, never
 * zero, so a line breaks at it and a bar is left out.
 */

export interface Box {
  readonly width: number;
  readonly height: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
  readonly value: number;
  readonly index: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

/** How far a band runs past its last mark, so the marker never sits on the edge: a layout choice. */
const BAND_PAST_RDA = 1.5;
const BAND_PAST_UL = 1.25;

/** A linear map from `domain` onto `range`. A domain of one value maps everything to the range's start. */
export function scale(domain: readonly [number, number], range: readonly [number, number]): (value: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  if (d1 === d0) return () => r0;
  return (value) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0);
}

/** The smallest "nice" number (1, 2, 2.5 or 5 times a power of ten) at or above `value`; 1 for nothing to show. */
export function niceCeiling(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * power >= value - 1e-9) return step * power;
  return 10 * power;
}

/** The top of a chart's scale: a nice number at or above the largest value (and the target, if any). */
export function topOf(values: readonly (number | null)[], target?: number): number {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  return niceCeiling(Math.max(0, target ?? 0, ...present));
}

/** The x of each of `count` evenly spaced places across the box. */
export function columns(count: number, box: Box): number[] {
  const inner = box.width - box.left - box.right;
  if (count <= 1) return [box.left + inner / 2];
  return Array.from({ length: count }, (_, index) => round(box.left + (index * inner) / (count - 1)));
}

export interface LineGeometry {
  /** The line, broken where a value is missing. */
  readonly line: string;
  /** The soft fill under each unbroken run, closed down to the foot of the scale. */
  readonly area: string;
  readonly points: readonly Point[];
  /** The scale's foot and top, and its marks from foot to top. */
  readonly bottom: number;
  readonly top: number;
  readonly ticks: readonly number[];
  /** Where a value sits on the chart, up and down. */
  readonly y: (value: number) => number;
}

export interface LineOptions {
  /** A line the values are measured against (a goal weight, a day's target). */
  readonly target?: number;
  /**
   * Whether the scale starts at zero: yes for amounts (steps, grams), where the height is the amount;
   * no for a measure that moves within a narrow range (weight), where a scale from zero would flatten
   * every change into a straight line. Then the scale is fitted around the values, and its marks say so.
   */
  readonly fromZero?: boolean;
}

/** The marks of a scale fitted around `low` to `high`: at least three, a nice step apart. */
export function fittedTicks(low: number, high: number): number[] {
  const [from, to] = low === high ? [low - 1, high + 1] : [low, high];
  const step = niceCeiling((to - from) / 2);
  const bottom = Math.floor(from / step) * step;
  const ticks: number[] = [];
  for (let tick = bottom; ticks.length < 3 || tick - step < to - 1e-9; tick += step) ticks.push(round(tick));
  return ticks;
}

/** A line through the values, one place per value; a missing value breaks it. */
export function lineGeometry(values: readonly (number | null)[], box: Box, options: LineOptions = {}): LineGeometry {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  const fromZero = options.fromZero ?? true;
  let ticks: number[];
  if (fromZero || present.length === 0) {
    const top = topOf(values, options.target);
    ticks = [0, top / 2, top];
  } else {
    const marked = options.target === undefined ? present : [...present, options.target];
    ticks = fittedTicks(Math.min(...marked), Math.max(...marked));
  }
  const bottom = ticks[0] ?? 0;
  const top = ticks.at(-1) ?? 1;
  const toY = scale([bottom, top], [box.height - box.bottom, box.top]);
  const y = (value: number): number => round(toY(value));
  const xs = columns(values.length, box);
  const baseline = y(bottom);
  const runs: Point[][] = [];
  let run: Point[] = [];
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      if (run.length > 0) runs.push(run);
      run = [];
      return;
    }
    run.push({ x: xs[index] ?? 0, y: y(value), value, index });
  });
  if (run.length > 0) runs.push(run);
  const path = (points: readonly Point[]): string => points.map((point, index) => `${index === 0 ? 'M' : 'L'}${String(point.x)} ${String(point.y)}`).join('');
  const line = runs.map(path).join('');
  const area = runs
    .filter((points) => points.length > 1)
    .map((points) => `${path(points)}L${String(points.at(-1)?.x ?? 0)} ${String(baseline)}L${String(points[0]?.x ?? 0)} ${String(baseline)}Z`)
    .join('');
  return { line, area, points: runs.flat(), bottom, top, ticks, y };
}

export interface Bar {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly value: number;
  readonly index: number;
}

/** Bars from a zero baseline, one slot per value; a missing value leaves its slot empty. */
export function barGeometry(values: readonly (number | null)[], box: Box, gap = 0.3): { readonly bars: readonly Bar[]; readonly top: number } {
  const top = topOf(values);
  const y = scale([0, top], [box.height - box.bottom, box.top]);
  const inner = box.width - box.left - box.right;
  const slot = values.length === 0 ? 0 : inner / values.length;
  const width = round(slot * (1 - gap));
  const bars: Bar[] = [];
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) return;
    const height = round(y(0) - y(Math.max(0, value)));
    bars.push({ x: round(box.left + index * slot + (slot - width) / 2), y: round(y(0) - height), width, height, value, index });
  });
  return { bars, top };
}

export interface Arc {
  /** The arc for the part done, empty for none. */
  readonly path: string;
  /** How much of the ring it fills, from 0 to 1. */
  readonly filled: number;
  /** Whether the value went past the target (the ring is full, and says so). */
  readonly over: boolean;
}

/** A ring's arc for `value` of `target`, from twelve o'clock, clockwise. */
export function ringArc(value: number, target: number, centre: number, radius: number): Arc {
  const fraction = target > 0 && Number.isFinite(value) ? Math.max(0, value / target) : 0;
  const filled = Math.min(1, fraction);
  if (filled <= 0) return { path: '', filled: 0, over: false };
  const end = Math.min(filled, 0.9999) * 2 * Math.PI;
  const x = round(centre + radius * Math.sin(end));
  const y = round(centre - radius * Math.cos(end));
  const large = end > Math.PI ? 1 : 0;
  return { path: `M${String(centre)} ${String(round(centre - radius))}A${String(radius)} ${String(radius)} 0 ${String(large)} 1 ${String(x)} ${String(y)}`, filled, over: fraction > 1 };
}

export type BandKind = 'low' | 'mid' | 'good' | 'over';

export interface BandRanges {
  /** The average requirement. */
  readonly ear: number;
  /** The recommended allowance. */
  readonly rda: number;
  /** The tolerable upper limit, where there is one. */
  readonly ul?: number;
}

export interface BandSegment {
  readonly kind: BandKind;
  readonly x: number;
  readonly width: number;
}

/**
 * A nutrient's band (NUTRITION §1): below the average requirement, up to the RDA, at or above it, and
 * above the upper limit where there is one, laid along `width`, with where `value` falls. Ranges, never
 * red: the facts plainly.
 */
export function bandGeometry(ranges: BandRanges, value: number | null, width: number): { readonly segments: readonly BandSegment[]; readonly marker: number | null; readonly kind: BandKind | null; readonly max: number } {
  const max = ranges.ul === undefined ? ranges.rda * BAND_PAST_RDA : ranges.ul * BAND_PAST_UL;
  const x = scale([0, max], [0, width]);
  const edges: (readonly [BandKind, number, number])[] = [
    ['low', 0, ranges.ear],
    ['mid', ranges.ear, ranges.rda],
    ['good', ranges.rda, ranges.ul ?? max],
  ];
  if (ranges.ul !== undefined) edges.push(['over', ranges.ul, max]);
  const segments = edges.map(([kind, from, to]) => ({ kind, x: round(x(from)), width: round(x(to) - x(from)) }));
  if (value === null || !Number.isFinite(value)) return { segments, marker: null, kind: null, max };
  const kind: BandKind = value < ranges.ear ? 'low' : value < ranges.rda ? 'mid' : ranges.ul !== undefined && value > ranges.ul ? 'over' : 'good';
  return { segments, marker: round(x(Math.min(Math.max(value, 0), max))), kind, max };
}

export interface Cell {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** 0 to 4, or `null` for a day still to come. */
  readonly level: number | null;
  readonly week: number;
  readonly day: number;
}

/** The heatmap's grid: one column per week, one row per day, each day's level from 0 to 4. */
export function heatmapCells(weeks: readonly (readonly (number | null)[])[], size: number, gap: number): Cell[] {
  const cells: Cell[] = [];
  weeks.forEach((days, week) => {
    days.forEach((level, day) => {
      cells.push({ x: week * (size + gap), y: day * (size + gap), size, level: level === null ? null : Math.max(0, Math.min(4, Math.round(level))), week, day });
    });
  });
  return cells;
}

/** The level from 0 to 4 for an amount, against the most in the period: nothing is 0, the most is 4. */
export function heatLevel(amount: number, most: number): number {
  if (!(amount > 0) || !(most > 0)) return 0;
  return Math.max(1, Math.min(4, Math.ceil((amount / most) * 4)));
}
