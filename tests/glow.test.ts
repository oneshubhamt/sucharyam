/** The two colours a muscle glows in: working, and being stretched. */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { glowOf } from '../source/ui/art/figure/glow.ts';

/** How light a colour is, as WCAG 2.1 measures it: what is left to go by for eyes that do not tell the hues apart. */
function lightness(hex: string): number {
  const part = (at: number): number => ((Number.parseInt(hex.slice(at, at + 2), 16) / 255 + 0.055) / 1.055) ** 2.4;
  return 0.2126 * part(1) + 0.7152 * part(3) + 0.0722 * part(5);
}

it('glows in a darker colour where a muscle is stretched than where it works, told apart without its hue', () => {
  const [works, stretches] = [false, true].map((stretched) => glowOf({ muscles: {}, help: 1, stretched })[0]);
  assert.ok(works !== undefined && stretches !== undefined);
  assert.ok((lightness(works) + 0.05) / (lightness(stretches) + 0.05) > 2.5);
});
