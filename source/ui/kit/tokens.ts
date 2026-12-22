/**
 * The design tokens (PLAN §12–13): colour roles in light and dark, type, spacing, radii, sizes and
 * motion. This file is their one source. The build turns it into the stylesheet's custom properties
 * (`tokensCss`), the tests check every pair of colours that meet on screen for contrast (WCAG AA), and
 * code reads them by name. A role missing from either theme does not compile.
 *
 * One look for everyone, in light and dark: warm paper and ink, one calm teal accent, amber for what
 * needs attention, never red. The muscle colours are one warm saffron scale, the body itself a calm
 * neutral (approved by the owner, 13 Dec 2026; DECISIONS).
 */

/** Every colour role, with what it is for. */
export const COLOUR_ROLES = {
  canvas: 'the page behind everything',
  surface: 'cards, sheets, the tab bar',
  sunken: 'tracks, wells and empty parts of charts',
  ink: 'text and icons',
  'ink-muted': 'secondary text',
  line: 'decorative borders and dividers, which carry no meaning',
  'control-line': 'the borders of controls, which must be seen (3:1)',
  accent: 'primary actions, links, chosen things, the focus ring',
  'on-accent': 'text and icons on the accent',
  'accent-soft': 'the background of a chosen option',
  'accent-ink': 'accent-coloured text on the soft accent',
  caution: 'what needs attention: an update, a held setting (never red)',
  'caution-soft': 'the background of a caution line',
  inverse: 'the undo line and other brief messages',
  'on-inverse': 'text on the inverse',
  'chart-1': 'the first series',
  'chart-2': 'the second series',
  'chart-3': 'the third series',
  'band-low': 'below the average requirement',
  'band-mid': 'between the average requirement and the RDA',
  'band-good': 'at or above the RDA',
  'band-over': 'above the upper limit',
  'heat-0': 'the heatmap: nothing',
  'heat-1': 'the heatmap: a little',
  'heat-2': 'the heatmap: some',
  'heat-3': 'the heatmap: a lot',
  'heat-4': 'the heatmap: the most',
  'muscle-body': 'the figure: the body, a calm neutral',
  'muscle-tertiary': 'the figure: muscles helping a little',
  'muscle-secondary': 'the figure: muscles helping',
  'muscle-primary': 'the figure: muscles working hardest',
  'figure-skin': 'the simple drawing: the body where it is not clothed, a calm neutral',
  'figure-shirt': 'the simple drawing: the shirt',
  'figure-trousers': 'the simple drawing: the trousers or shorts',
  'figure-hair': 'the simple drawing: hair, eyes and mouth',
  'figure-line': 'the simple drawing: every outline',
  'figure-shade': 'the simple drawing: the side away from the light',
  'figure-wood': 'the simple drawing: the top of a chair',
  'figure-wood-side': "the simple drawing: a chair's sides",
  scrim: 'the veil behind a sheet',
  shadow: 'the soft shadow of what floats (the tab bar on wide screens)',
} as const;

export type ColourRole = keyof typeof COLOUR_ROLES;
export type Palette = { readonly [K in ColourRole]: string };

export const LIGHT: Palette = {
  canvas: '#f7f5f2',
  surface: '#ffffff',
  sunken: '#efebe5',
  ink: '#1d1b19',
  'ink-muted': '#5c5650',
  line: '#e4ddd4',
  'control-line': '#8c837a',
  accent: '#0f6b5c',
  'on-accent': '#ffffff',
  'accent-soft': '#dcefea',
  'accent-ink': '#0b5548',
  caution: '#8a4b00',
  'caution-soft': '#fbefdc',
  inverse: '#2b2825',
  'on-inverse': '#f7f5f2',
  'chart-1': '#0f6b5c',
  'chart-2': '#b5651d',
  'chart-3': '#4a5a9c',
  'band-low': '#d9d3cb',
  'band-mid': '#a9d6cb',
  'band-good': '#2f8f7c',
  'band-over': '#d99a3d',
  'heat-0': '#ece7e0',
  'heat-1': '#c7e4dc',
  'heat-2': '#8ccbbb',
  'heat-3': '#3f9f8a',
  'heat-4': '#0f6b5c',
  'muscle-body': '#c9c3bb',
  'muscle-tertiary': '#f8e6cb',
  'muscle-secondary': '#f2c98a',
  'muscle-primary': '#e0922f',
  'figure-skin': '#d9cfc4',
  'figure-shirt': '#7fa79e',
  'figure-trousers': '#5d6f78',
  'figure-hair': '#4a423c',
  'figure-line': '#5a514a',
  'figure-shade': 'rgb(40 30 20 / 0.12)',
  'figure-wood': '#e9dfd0',
  'figure-wood-side': '#d5c8b5',
  scrim: 'rgb(20 18 16 / 0.4)',
  shadow: 'rgb(20 18 16 / 0.08)',
};

export const DARK: Palette = {
  canvas: '#151413',
  surface: '#201e1c',
  sunken: '#2a2725',
  ink: '#f2eee9',
  'ink-muted': '#b5ada5',
  line: '#3a3632',
  'control-line': '#8a827a',
  accent: '#5cc8b0',
  'on-accent': '#0d1f1b',
  'accent-soft': '#1f3a34',
  'accent-ink': '#8fe0cc',
  caution: '#f0b866',
  'caution-soft': '#3a2c17',
  inverse: '#ece7e0',
  'on-inverse': '#1d1b19',
  'chart-1': '#5cc8b0',
  'chart-2': '#e8a94e',
  'chart-3': '#9aa6e6',
  'band-low': '#4a4540',
  'band-mid': '#2f6b5f',
  'band-good': '#5cc8b0',
  'band-over': '#e8a94e',
  'heat-0': '#2a2725',
  'heat-1': '#1f4a41',
  'heat-2': '#2b7062',
  'heat-3': '#3f9f8a',
  'heat-4': '#6fd6bf',
  'muscle-body': '#6b655f',
  'muscle-tertiary': '#7a5f38',
  'muscle-secondary': '#a8772f',
  'muscle-primary': '#f0a640',
  'figure-skin': '#a3978b',
  'figure-shirt': '#4f7a71',
  'figure-trousers': '#46555d',
  'figure-hair': '#4d433c',
  'figure-line': '#171412',
  'figure-shade': 'rgb(0 0 0 / 0.18)',
  'figure-wood': '#6e6152',
  'figure-wood-side': '#574c40',
  scrim: 'rgb(0 0 0 / 0.55)',
  shadow: 'rgb(0 0 0 / 0.35)',
};

/**
 * The pairs of colours that meet on screen, and the contrast each needs (WCAG 2.1 AA): 4.5 for text,
 * 3 for large text, controls' borders, the focus ring and parts of charts that carry meaning.
 */
export const CONTRAST = {
  /** Text, at any size below large. */
  text: 4.5,
  /** Large text (24 px, or 18.66 px bold), controls' borders, the focus ring and chart marks that carry meaning. */
  large: 3,
} as const;

export const CONTRAST_PAIRS: readonly (readonly [ColourRole, ColourRole, number])[] = [
  ['ink', 'canvas', CONTRAST.text],
  ['ink', 'surface', CONTRAST.text],
  ['ink', 'sunken', CONTRAST.text],
  ['ink-muted', 'canvas', CONTRAST.text],
  ['ink-muted', 'surface', CONTRAST.text],
  ['ink-muted', 'sunken', CONTRAST.text],
  ['accent', 'canvas', CONTRAST.text],
  ['accent', 'surface', CONTRAST.text],
  ['on-accent', 'accent', CONTRAST.text],
  ['accent-ink', 'accent-soft', CONTRAST.text],
  ['ink', 'accent-soft', CONTRAST.text],
  ['caution', 'caution-soft', CONTRAST.text],
  ['ink', 'caution-soft', CONTRAST.text],
  ['on-inverse', 'inverse', CONTRAST.text],
  ['control-line', 'surface', CONTRAST.large],
  ['control-line', 'canvas', CONTRAST.large],
  ['accent', 'accent-soft', CONTRAST.large],
  ['chart-1', 'surface', CONTRAST.large],
  ['chart-2', 'surface', CONTRAST.large],
  ['chart-3', 'surface', CONTRAST.large],
  ['band-good', 'surface', CONTRAST.large],
  ['heat-4', 'surface', CONTRAST.large],
];

/** Type: one family for every script, Latin from Inter, Devanagari and Kannada from Noto Sans. */
export const TYPE = {
  family: "'Inter', 'Noto Sans Devanagari', 'Noto Sans Kannada', system-ui, sans-serif",
  /** Kannada first on a Kannada page: both Noto files claim the joiners and the rupee sign, which must come from the script around them. */
  familyKannada: "'Inter', 'Noto Sans Kannada', 'Noto Sans Devanagari', system-ui, sans-serif",
  /** Sizes in rem of a 16 px base, scaled by the person's text size; nothing below 12 px (PLAN §12). */
  sizes: { xs: 0.75, sm: 0.875, md: 1, lg: 1.125, xl: 1.375, xxl: 1.75, display: 2.25 },
  weights: { regular: 400, strong: 600 },
  /** The marks above and below Devanagari, and Kannada's letters under letters, need more room than Latin. */
  leading: { body: 1.5, heading: 1.2, bodyIndic: 1.65, headingIndic: 1.35 },
} as const;

/** The pixels in a rem at the base size: the browser's own root size, which the person's text size multiplies. */
export const REM_PX = 16;

/** Spacing, in rem: a 4 px step at the base size. */
export const SPACE = { 1: 0.25, 2: 0.5, 3: 0.75, 4: 1, 5: 1.25, 6: 1.5, 7: 2, 8: 3 } as const;

export const RADIUS = { sm: 0.5, md: 0.75, lg: 1, xl: 1.5 } as const;

/** Sizes of things a finger meets, in rem: at least 44 px at the base size (PLAN §12). */
export const SIZE = { touch: 2.75, big: 4.5, icon: 1.5, measure: 44 } as const;

/** Motion (PLAN §12): one easing curve and a few named durations, all zero under reduced motion. */
export const MOTION = {
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  durations: { quick: 120, base: 200, slow: 360 },
} as const;

export type Duration = keyof typeof MOTION.durations;

function block(selector: string, lines: readonly string[]): string {
  return `${selector}{${lines.join(';')}}`;
}

function colours(palette: Palette): string[] {
  return Object.entries(palette).map(([role, value]) => `--${role}:${value}`);
}

/** The custom properties the stylesheet starts with, generated at build time from the values above. */
export function tokensCss(): string {
  const shared = [
    `--font:${TYPE.family}`,
    ...Object.entries(TYPE.sizes).map(([name, rem]) => `--text-${name}:${String(rem)}rem`),
    ...Object.entries(TYPE.weights).map(([name, weight]) => `--weight-${name}:${String(weight)}`),
    `--leading:${String(TYPE.leading.body)}`,
    `--leading-heading:${String(TYPE.leading.heading)}`,
    ...Object.entries(SPACE).map(([step, rem]) => `--space-${step}:${String(rem)}rem`),
    ...Object.entries(RADIUS).map(([name, rem]) => `--radius-${name}:${String(rem)}rem`),
    `--radius-full:999px`,
    ...Object.entries(SIZE).map(([name, value]) => `--size-${name}:${String(value)}rem`),
    `--ease:${MOTION.easing}`,
    ...Object.entries(MOTION.durations).map(([name, ms]) => `--duration-${name}:${String(ms)}ms`),
    'color-scheme:light',
    ...colours(LIGHT),
  ];
  const dark = ['color-scheme:dark', ...colours(DARK)];
  const stillDurations = Object.keys(MOTION.durations).map((name) => `--duration-${name}:0ms`);
  return [
    block(':root', shared),
    `@media (prefers-color-scheme:dark){${block(":root:not([data-theme='light'])", dark)}}`,
    block(":root[data-theme='dark']", dark),
    block(':root:is(:lang(hi),:lang(kn))', [`--leading:${String(TYPE.leading.bodyIndic)}`, `--leading-heading:${String(TYPE.leading.headingIndic)}`]),
    block(':root:lang(kn)', [`--font:${TYPE.familyKannada}`]),
    `@media (prefers-reduced-motion:reduce){${block(':root', stillDurations)}}`,
  ].join('\n');
}

/** The relative luminance of a `#rrggbb` colour (WCAG 2.1). */
export function luminance(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(hex);
  if (match === null) throw new RangeError(`${hex} is not a #rrggbb colour`);
  const [r, g, b] = [match[1], match[2], match[3]].map((part) => {
    const channel = Number.parseInt(part ?? '0', 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** The contrast ratio of two colours (WCAG 2.1), from 1 to 21. */
export function contrast(one: string, two: string): number {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}
