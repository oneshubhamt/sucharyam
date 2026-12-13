/**
 * The SVG chart kit (PLAN §12): line with a soft fill, bars, sparkline, ring, nutrient band, the
 * 12-week heatmap and the week strip. Our own, offline, in the app's colours (CSS classes over the
 * colour roles, so both themes follow), animated with CSS and still under reduced motion. Each chart is
 * an image with a one-sentence label that says what it shows, which the caller writes from the word list.
 */

import { bandGeometry, barGeometry, heatmapCells, lineGeometry, ringArc, type BandRanges, type Box, type LineOptions } from './geometry.ts';

const SVG = 'http://www.w3.org/2000/svg';

type Attributes = Readonly<Record<string, string | number | undefined>>;

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Attributes = {}, children: readonly (SVGElement | string)[] = []): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) if (value !== undefined) node.setAttribute(name, String(value));
  node.append(...children);
  return node;
}

/** The chart's frame: an image named by its label, scaled to its container's width. */
function frame(kind: string, width: number, height: number, label: string, children: readonly SVGElement[]): SVGSVGElement {
  return svgEl('svg', { class: `chart ${kind}`, viewBox: `0 0 ${String(width)} ${String(height)}`, role: 'img', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet' }, children);
}

export interface LineChartOptions extends LineOptions {
  readonly values: readonly (number | null)[];
  readonly label: string;
  /** How the scale's numbers are written, in the page's language. */
  readonly format: (value: number) => string;
}

const LINE_BOX: Box = { width: 320, height: 160, top: 12, right: 12, bottom: 22, left: 36 };

/** A line over time with a soft fill, its scale marked, an optional target line, and the latest value dotted. */
export function lineChart(options: LineChartOptions): SVGSVGElement {
  const box = LINE_BOX;
  const geometry = lineGeometry(options.values, box, options);
  const grid = geometry.ticks.map((value) =>
    svgEl('g', { class: 'grid' }, [
      svgEl('line', { x1: box.left, x2: box.width - box.right, y1: geometry.y(value), y2: geometry.y(value) }),
      svgEl('text', { x: box.left - 6, y: geometry.y(value) + 4, 'text-anchor': 'end' }, [options.format(value)]),
    ]),
  );
  const last = geometry.points.at(-1);
  return frame('line-chart', box.width, box.height, options.label, [
    ...grid,
    ...(options.target === undefined ? [] : [svgEl('line', { class: 'target', x1: box.left, x2: box.width - box.right, y1: geometry.y(options.target), y2: geometry.y(options.target) })]),
    svgEl('path', { class: 'area', d: geometry.area }),
    svgEl('path', { class: 'stroke draw', d: geometry.line, pathLength: 1 }),
    ...(last === undefined ? [] : [svgEl('circle', { class: 'dot', cx: last.x, cy: last.y, r: 4 })]),
  ]);
}

/** A small line without a scale, for a row: the shape of the last few days, fitted around the values. */
export function sparkline(values: readonly (number | null)[], label: string): SVGSVGElement {
  const box: Box = { width: 96, height: 28, top: 3, right: 4, bottom: 3, left: 4 };
  const geometry = lineGeometry(values, box, { fromZero: false });
  const last = geometry.points.at(-1);
  return frame('sparkline', box.width, box.height, label, [
    svgEl('path', { class: 'stroke', d: geometry.line }),
    ...(last === undefined ? [] : [svgEl('circle', { class: 'dot', cx: last.x, cy: last.y, r: 2.5 })]),
  ]);
}

export interface BarOptions {
  readonly values: readonly (number | null)[];
  /** A short name under each bar (a weekday's letter). */
  readonly names: readonly string[];
  readonly label: string;
  /** Which bar is today, drawn in the accent; the rest are softer. */
  readonly current?: number;
}

/** Bars from zero, each named below; a missing day has no bar. */
export function barChart(options: BarOptions): SVGSVGElement {
  const box: Box = { width: 320, height: 140, top: 10, right: 8, bottom: 22, left: 8 };
  const { bars } = barGeometry(options.values, box);
  const slot = (box.width - box.left - box.right) / Math.max(1, options.values.length);
  return frame('bar-chart', box.width, box.height, options.label, [
    svgEl('line', { class: 'baseline', x1: box.left, x2: box.width - box.right, y1: box.height - box.bottom, y2: box.height - box.bottom }),
    ...bars.map((bar) => svgEl('rect', { class: bar.index === options.current ? 'bar current grow' : 'bar grow', x: bar.x, y: bar.y, width: bar.width, height: bar.height, rx: Math.min(4, bar.width / 4) })),
    ...options.names.map((name, index) => svgEl('text', { x: box.left + slot * index + slot / 2, y: box.height - 6, 'text-anchor': 'middle' }, [name])),
  ]);
}

export interface RingOptions {
  readonly value: number | null;
  readonly target: number;
  readonly label: string;
  /** What the centre says (a percentage, or a short word), in the page's language. */
  readonly centre: string;
}

/** A ring filled toward a target; past it, full, with a small mark saying so; no data, a dashed outline. */
export function ring(options: RingOptions): SVGSVGElement {
  const size = 120;
  const radius = 48;
  const centre = size / 2;
  const arc = options.value === null ? null : ringArc(options.value, options.target, centre, radius);
  const parts: SVGElement[] = [
    svgEl('circle', { class: options.value === null ? 'track unknown' : 'track', cx: centre, cy: centre, r: radius }),
  ];
  if (arc !== null && arc.path !== '') parts.push(svgEl('path', { class: 'stroke draw', d: arc.path, pathLength: 1 }));
  if (arc?.over === true) parts.push(svgEl('circle', { class: 'over', cx: centre, cy: centre - radius, r: 6 }));
  parts.push(svgEl('text', { class: 'centre', x: centre, y: centre + 7, 'text-anchor': 'middle' }, [options.centre]));
  return frame('ring', size, size, options.label, parts);
}

export interface BandOptions extends BandRanges {
  readonly value: number | null;
  readonly label: string;
}

/** A nutrient's band: four calm ranges and a marker where the value falls (no marker when unknown). */
export function band(options: BandOptions): SVGSVGElement {
  const width = 320;
  const geometry = bandGeometry(options, options.value, width);
  return frame('band', width, 28, options.label, [
    ...geometry.segments.map((segment) => svgEl('rect', { class: `segment ${segment.kind}`, x: segment.x, y: 10, width: Math.max(0, segment.width - 2), height: 10, rx: 3 })),
    ...(geometry.marker === null ? [] : [svgEl('path', { class: 'marker', d: `M${String(geometry.marker)} 4l-5 -4h10z`, transform: 'translate(0 4)' }), svgEl('rect', { class: 'marker', x: geometry.marker - 1.5, y: 6, width: 3, height: 18, rx: 1.5 })]),
  ]);
}

/** The 12-week heatmap: one column a week, one row a day, five calm steps of the accent; days to come are blank. */
export function heatmap(weeks: readonly (readonly (number | null)[])[], label: string): SVGSVGElement {
  const size = 14;
  const gap = 4;
  const cells = heatmapCells(weeks, size, gap);
  const width = weeks.length * (size + gap) - gap;
  const height = 7 * (size + gap) - gap;
  return frame(
    'heatmap',
    width,
    height,
    label,
    cells.filter((cell) => cell.level !== null).map((cell) => svgEl('rect', { class: `cell heat-${String(cell.level)}`, x: cell.x, y: cell.y, width: cell.size, height: cell.size, rx: 3 })),
  );
}

export type DayState = 'kept' | 'partly' | 'not-today' | 'to-come' | 'none';

export interface StripDay {
  /** The day's short name, or a slot's picture word. */
  readonly name: string;
  readonly state: DayState;
}

/**
 * The week strip (and her day strip in Simple): a mark for each day or slot. Kept is a full dot, partly
 * a half, "not today" a calm ring with a dash (never a cross), still to come an empty ring.
 */
export function weekStrip(days: readonly StripDay[], label: string, today?: number): SVGSVGElement {
  const step = 44;
  const width = days.length * step;
  const parts: SVGElement[] = [];
  days.forEach((day, index) => {
    const cx = index * step + step / 2;
    const cy = 16;
    if (index === today) parts.push(svgEl('rect', { class: 'today', x: index * step + 3, y: 0, width: step - 6, height: 52, rx: 10 }));
    if (day.state === 'kept') parts.push(svgEl('circle', { class: 'mark kept', cx, cy, r: 9 }));
    else if (day.state === 'partly') parts.push(svgEl('circle', { class: 'mark ring', cx, cy, r: 8 }), svgEl('path', { class: 'mark kept', d: `M${String(cx)} ${String(cy - 9)}a9 9 0 0 1 0 18z` }));
    else if (day.state === 'not-today') parts.push(svgEl('circle', { class: 'mark ring muted', cx, cy, r: 8 }), svgEl('line', { class: 'mark dash', x1: cx - 4, x2: cx + 4, y1: cy, y2: cy }));
    else if (day.state === 'to-come') parts.push(svgEl('circle', { class: 'mark ring', cx, cy, r: 8 }));
    parts.push(svgEl('text', { x: cx, y: 44, 'text-anchor': 'middle' }, [day.name]));
  });
  return frame('strip', width, 52, label, parts);
}
