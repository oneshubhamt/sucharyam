/** The library of sounds (PLAN §10): one file for each different step, no more, and the app's list of them as they are. */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { EXERCISES } from '../content/exercises.ts';
import { PLANS } from '../content/plans.ts';
import { LANGUAGES } from '../source/domain/choices.ts';
import { indexFile, made, nearlyAlike, SOUND_INDEX, wordings } from '../tools/sounds.ts';

describe('the library of sounds', () => {
  it('gives every different line a key of its own', () => {
    for (const lang of LANGUAGES) {
      const texts = new Set([...EXERCISES.flat().flatMap(({ steps }) => steps), ...PLANS.flat().flatMap(({ teaching }) => teaching.flatMap(({ text }) => text?.paragraphs ?? []))].flatMap(({ [lang]: words }) => words ?? []));
      assert.equal(wordings(lang).size, texts.size, lang);
    }
  });

  it('holds only sounds of steps as they are worded now, and lists them: else run "npm run sounds"', () => {
    for (const lang of LANGUAGES) for (const key of made(lang)) assert.ok(wordings(lang).has(key), `no step uses ${lang}/${key}.mp3: remove it`);
    assert.equal(fs.readFileSync(SOUND_INDEX, 'utf8'), indexFile());
  });

  it('lists a sound under its language and its key', () => {
    const index = indexFile((lang) => (lang === 'kn' ? ['0123456789abcdef'] : []));
    assert.ok(index.includes("import kn0123456789abcdef from './kn/0123456789abcdef.mp3';"));
    assert.ok(index.includes("  kn: { '0123456789abcdef': kn0123456789abcdef, },"));
  });

  it('finds a step worded twice, but not two that ask for different things', () => {
    assert.deepEqual(nearlyAlike(['Lower slowly.', 'Lower it slowly.', 'Hold for 3.', 'Hold for 5.']), [['Lower slowly.', 'Lower it slowly.']]);
  });
});
