/**
 * The kit's icons (PLAN §12): line drawings on a 24-unit grid, in the text's own colour, hidden from
 * screen readers (the label beside each, or its button's name, says what it is). The tab icons follow
 * today's app; the gallery shows them all.
 */

const DRAWINGS = {
  /** Today: a bolt, as in today's app. */
  today: ['M13 2 4 14h7l-1 8 9-12h-7z'],
  /** Food: a bowl with steam. */
  food: ['M3 12h18a9 8 0 0 1-18 0z', 'M9 8c0-1.5 1.5-1.5 1.5-3S9 3.5 9 2', 'M14 8c0-1.5 1.5-1.5 1.5-3S14 3.5 14 2'],
  /** Training: a barbell, as today's Lifts. */
  training: ['M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11'],
  /** Body: a figure, as today's. */
  body: ['M12 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5z', 'M12 8v7M7 11l5-3 5 3M9 21l3-6 3 6'],
  /** More: three dots. */
  more: [
    'M5 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3z',
    'M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3z',
    'M19 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3z',
  ],
  /** Settings: three sliders. */
  settings: ['M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12', 'M16 4v4M10 10v4M18 16v4'],
  /** Everything: four tiles. */
  everything: ['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  /** Simple: the sun over a day. */
  simple: [
    'M12 8a4 4 0 1 1 0 8 4 4 0 1 1 0-8z',
    'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  ],
  /** Controls. */
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  close: ['M6 6l12 12M18 6 6 18'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  search: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 1 1 0-13z', 'M15.5 15.5 20 20'],
  play: ['M8 5l11 7-11 7z'],
  pause: ['M8 5v14M16 5v14'],
  sound: ['M4 9.5v5h3.5L12 19V5L7.5 9.5z', 'M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11'],
  chevron: ['M9 5l7 7-7 7'],
  back: ['M15 5l-7 7 7 7'],
  undo: ['M4 9h10a5 5 0 0 1 0 10h-3', 'M8 5 4 9l4 4'],
  /** Pain: none, some, a lot. */
  'pain-none': ['M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18z', 'M8.8 9.5v.3M15.2 9.5v.3', 'M8 14c1 1.7 2.4 2.5 4 2.5s3-.8 4-2.5'],
  'pain-some': ['M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18z', 'M8.8 9.5v.3M15.2 9.5v.3', 'M8.5 15.5h7'],
  'pain-lot': ['M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18z', 'M7.2 9.4l2.4-1.3M16.8 9.4l-2.4-1.3M9 11.2v.3M15 11.2v.3', 'M8 17c1-1.8 2.4-2.6 4-2.6s3 .8 4 2.6'],
  /** A file, with a corner folded. */
  file: ['M6 3h8l5 5v13H6z', 'M14 3v5h5'],
  info: ['M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18z', 'M12 11v6M12 7.5v.5'],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export type IconName = keyof typeof DRAWINGS;

/** Every icon's name, in the order drawn. */
export const ICON_NAMES: readonly IconName[] = Object.keys(DRAWINGS).filter((name): name is IconName => Object.hasOwn(DRAWINGS, name));

const SVG = 'http://www.w3.org/2000/svg';

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', 'icon');
  for (const d of DRAWINGS[name]) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}
