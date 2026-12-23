import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isProfileId, type ProfileId } from '../domain/profile-id.ts';
import type { SettingValues } from '../domain/settings.ts';
import { timeZoneOf } from '../domain/time.ts';
import { clampScale, firstRunPaint, paintFromSettings, stepScale } from './first-paint.ts';
import { RULES } from './rules.ts';

/** A profile id for a test, checked as the app checks one. */
function profileId(text: string): ProfileId {
  if (!isProfileId(text)) throw new Error(`Not a profile id: ${text}`);
  return text;
}

const SETTINGS: SettingValues = { theme: 'dark', lang: 'hi', scale: 1.375, presentation: 'simple', timeZone: timeZoneOf('Asia/Kolkata'), figure: 'female-older' };
const MAA = profileId('prof_3f9c2b1e7a604d1c8e5b2f90a1c3d4e6');

describe('the look of the page', () => {
  it('is as the settings say, once they are read', () => {
    assert.deepEqual(paintFromSettings(SETTINGS, MAA), { lang: 'hi', theme: 'dark', scale: 1.375, presentation: 'simple', profileScope: MAA });
  });

  it("before anyone is known, speaks the first of the device's languages that the app does, and guesses no one", () => {
    assert.deepEqual(firstRunPaint(['kn-IN', 'hi-IN', 'en-GB']), { lang: 'kn', theme: 'auto', scale: RULES.textScaleMin, presentation: null, profileScope: null });
    assert.equal(firstRunPaint(['ta-IN', 'HI']).lang, 'hi');
    // `knx` and `hil` are other languages, though they begin alike.
    for (const others of [[], ['ta-IN', 'fr'], ['hil-PH', 'knx']]) assert.equal(firstRunPaint(others).lang, 'en');
  });

  it('keeps the scale within the rules: below is raised, above is capped, between is kept', () => {
    assert.equal(clampScale(RULES.textScaleMin - 0.5), RULES.textScaleMin);
    assert.equal(clampScale(RULES.textScaleMax + 3), RULES.textScaleMax);
    const between = (RULES.textScaleMin + RULES.textScaleMax) / 2;
    assert.equal(clampScale(between), between);
    for (const broken of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.equal(clampScale(broken), RULES.textScaleMin);
    }
    assert.equal(paintFromSettings({ ...SETTINGS, scale: 40 }, MAA).scale, RULES.textScaleMax);
  });
});

describe('stepping the text size', () => {
  const step = RULES.textScaleStep;

  it('moves one step at a time, and stops at the bounds', () => {
    assert.equal(stepScale(RULES.textScaleMin, 1), RULES.textScaleMin + step);
    assert.equal(stepScale(RULES.textScaleMin, -1), RULES.textScaleMin);
    assert.equal(stepScale(RULES.textScaleMax, 1), RULES.textScaleMax);
    assert.equal(stepScale(RULES.textScaleMax, -1), RULES.textScaleMax - step);
  });

  it('comes back where it started, from every step', () => {
    for (let scale: number = RULES.textScaleMin; scale < RULES.textScaleMax; scale += step) {
      assert.equal(stepScale(stepScale(scale, 1), -1), scale, String(scale));
    }
  });

  it("lands on Simple's size, and spans the bounds in whole steps", () => {
    let scale: number = RULES.textScaleMin;
    const seen: number[] = [];
    while (scale < RULES.textScaleMax) {
      scale = stepScale(scale, 1);
      seen.push(scale);
    }
    assert.ok(seen.includes(RULES.simpleScale));
    assert.equal(seen.length, (RULES.textScaleMax - RULES.textScaleMin) / step);
  });

  it('moves a size between steps to the next step either way', () => {
    const between = RULES.textScaleMin + step / 2;
    assert.equal(stepScale(between, 1), RULES.textScaleMin + step);
    assert.equal(stepScale(between, -1), RULES.textScaleMin);
  });
});
