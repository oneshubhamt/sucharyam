/**
 * Routes (PLAN §5): an address names a screen; what the presentation does not reach goes home, with the
 * address replaced; settings is reached from every presentation.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PRESETS } from '../presentations/presets.ts';
import { BEHIND_DOOR, SCREEN_IDS, backFromSettings, hashOf, homeOf, reachable, resolve, screenOf, tabFor } from './routes.ts';

describe('routes', () => {
  it('reads back every address it writes (a round trip)', () => {
    for (const screen of SCREEN_IDS) assert.equal(screenOf(hashOf(screen)), screen);
  });

  it('names no screen for anything else', () => {
    for (const hash of ['', '#', '#/', '#today', '#/Today', '#/today/', '#/nowhere', '/today', '#/settings?x']) assert.equal(screenOf(hash), null, hash);
  });

  it('starts every presentation on Today', () => {
    for (const preset of Object.values(PRESETS)) assert.equal(homeOf(preset), 'today', preset.id);
  });

  it('reaches settings, the library and Today, from every presentation', () => {
    for (const preset of Object.values(PRESETS)) {
      for (const screen of ['settings', 'library', 'exercise'] as const) assert.ok(reachable(preset).includes(screen), preset.id);
      assert.ok(reachable(preset).includes('today'), preset.id);
    }
  });

  it('shows a reached screen as named, and sends anything else home to be replaced', () => {
    const gym = PRESETS.gym;
    assert.deepEqual(resolve('#/training', gym, false), { screen: 'training', replace: false });
    assert.deepEqual(resolve('#/settings', gym, false), { screen: 'settings', replace: false }, 'no door where there is a tab bar');
    assert.deepEqual(resolve('#/food', gym, false), { screen: 'today', replace: true });
    assert.deepEqual(resolve('', gym, false), { screen: 'today', replace: true });
    assert.deepEqual(resolve('#/setup', gym, true), { screen: 'today', replace: true }, 'setting up for someone else belongs to Simple');
    assert.deepEqual(resolve('#/family', gym, true), { screen: 'today', replace: true });
    assert.deepEqual(resolve('#/training', PRESETS.simple, true), { screen: 'today', replace: true });
  });

  it('shows the page at the door for every screen behind it, until the door is open', () => {
    const { simple } = PRESETS;
    for (const screen of BEHIND_DOOR) {
      assert.deepEqual(resolve(hashOf(screen), simple, false), { screen: 'family', replace: true }, screen);
      assert.deepEqual(resolve(hashOf(screen), simple, true), { screen, replace: false }, screen);
    }
    assert.deepEqual(resolve('#/family', simple, false), { screen: 'family', replace: false });
    assert.deepEqual(resolve('#/today', simple, false), { screen: 'today', replace: false });
  });

  it("marks settings under More where the tab bar has it, and Back leads there; else home", () => {
    assert.equal(tabFor('settings', PRESETS.everything), 'more');
    assert.equal(backFromSettings(PRESETS.everything), 'more');
    for (const screen of ['files', 'library', 'exercise'] as const) assert.equal(tabFor(screen, PRESETS.everything), 'more', screen);
    assert.equal(tabFor('settings', PRESETS.simple), null);
    assert.equal(backFromSettings(PRESETS.simple), 'today');
    assert.equal(tabFor('food', PRESETS.gym), null);
  });
});
