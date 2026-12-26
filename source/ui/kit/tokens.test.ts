/**
 * The design tokens (PLAN §12): one source for both themes, every pair of colours that meets on screen
 * readable in both (WCAG 2.1 AA), and the stylesheet generated from them carrying every value.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { COLOUR_ROLES, CONTRAST, CONTRAST_PAIRS, DARK, LIGHT, MOTION, TYPE, contrast, luminance, tokensCss } from './tokens.ts';

const THEMES = { light: LIGHT, dark: DARK } as const;
const names = (text: string, pattern: RegExp): readonly string[] => [...text.matchAll(pattern)].map(([, name = '']) => name);

describe('design tokens', () => {
  it('gives every colour role a value in both themes, and nothing else', () => {
    const roles = Object.keys(COLOUR_ROLES).sort();
    for (const [theme, palette] of Object.entries(THEMES)) {
      assert.deepEqual(Object.keys(palette).sort(), roles, theme);
      for (const [role, value] of Object.entries(palette)) {
        if (role === 'scrim' || role === 'shadow') assert.match(value, /^rgb\(\d+ \d+ \d+ \/ 0?\.\d+\)$/u, `${theme} ${role}`);
        else assert.match(value, /^#[0-9a-f]{6}$/u, `${theme} ${role} is a lower-case #rrggbb colour`);
      }
    }
  });

  it('describes what every colour role is for', () => {
    for (const [role, note] of Object.entries(COLOUR_ROLES)) assert.ok(note.length > 10, role);
  });

  it('keeps every pair that meets on screen readable, in both themes (WCAG 2.1 AA)', () => {
    for (const [theme, palette] of Object.entries(THEMES)) {
      for (const [front, back, needs] of CONTRAST_PAIRS) {
        const ratio = contrast(palette[front], palette[back]);
        assert.ok(ratio >= needs, `${theme}: ${front} on ${back} is ${ratio.toFixed(2)}, needs ${String(needs)}`);
      }
    }
  });

  it('checks text at 4.5 and only controls, rings and chart marks at 3', () => {
    for (const [front, , needs] of CONTRAST_PAIRS) {
      const text = !/^(?:control-line|chart-|band-|heat-)/u.test(front) && !(front === 'accent' && needs === CONTRAST.large);
      if (text) assert.equal(needs, CONTRAST.text, front);
      else assert.ok(needs >= CONTRAST.large, front);
    }
  });

  it('pairs every text colour with each surface it is drawn on', () => {
    const pairs = new Set(CONTRAST_PAIRS.map(([front, back]) => `${front}/${back}`));
    for (const front of ['ink', 'ink-muted'] as const) for (const back of ['canvas', 'surface', 'sunken'] as const) assert.ok(pairs.has(`${front}/${back}`), `${front} on ${back}`);
  });

  it('measures contrast as WCAG defines it', () => {
    assert.equal(luminance('#000000'), 0);
    assert.equal(luminance('#ffffff'), 1);
    assert.equal(contrast('#000000', '#ffffff'), 21);
    assert.equal(contrast('#ffffff', '#000000'), 21, 'either way round');
    assert.equal(contrast('#777777', '#777777'), 1);
    assert.equal(contrast('#767676', '#ffffff').toFixed(2), '4.54', 'the grey that just passes on white');
    assert.throws(() => luminance('#fff'), RangeError);
    assert.throws(() => luminance('teal'), RangeError);
  });

  it('writes every token into the stylesheet, light first and dark by choice or by the system', () => {
    const css = tokensCss();
    for (const [role, value] of Object.entries(LIGHT)) assert.ok(css.includes(`--${role}:${value}`), `light ${role}`);
    for (const [role, value] of Object.entries(DARK)) assert.ok(css.includes(`--${role}:${value}`), `dark ${role}`);
    for (const [name, rem] of Object.entries(TYPE.sizes)) assert.ok(css.includes(`--text-${name}:${String(rem)}rem`), name);
    assert.ok(css.includes("@media (prefers-color-scheme:dark){:root:not([data-theme='light'])"), 'the system picks dark unless light is chosen');
    assert.ok(css.includes(":root[data-theme='dark']{"), 'dark, chosen');
    assert.ok(css.includes(`:root:is(:lang(hi),:lang(kn)){--leading:${String(TYPE.leading.bodyIndic)};`), 'Hindi and Kannada get more room between lines');
    assert.ok(css.includes(`:root:lang(kn){--font:${TYPE.familyKannada}}`), 'a Kannada page takes the characters both Noto files claim from the Kannada one');
  });

  it('has a value for every name the stylesheets use: a rule with an unknown one is dropped without a word', () => {
    const sheets = ['base.css', 'components.css'].map((name) => fs.readFileSync(new URL(name, import.meta.url), 'utf8')).join('\n');
    const setByScript = ['--steps', '--second', '--picked'];
    const given = new Set([...names(tokensCss() + sheets, /(--[\w-]+)\s*:/gu), ...setByScript]);
    assert.deepEqual(names(sheets, /var\((--[\w-]+)\)/gu).filter((name) => !given.has(name)), []);
  });

  it('stills every motion for those who ask for less', () => {
    const css = tokensCss();
    const still = /@media \(prefers-reduced-motion:reduce\)\{:root\{([^}]*)\}\}/u.exec(css)?.[1] ?? '';
    for (const name of Object.keys(MOTION.durations)) assert.ok(still.includes(`--duration-${name}:0ms`), name);
  });
});
