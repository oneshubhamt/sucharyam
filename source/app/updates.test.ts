import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { Updates } from './updates.ts';

/** The journeys drive the real worker (`tests/browser/offline.test.ts`); here, only what needs a clock or no worker. */
describe('new versions', () => {
  it('are nothing to a browser without service workers: the app goes on, and applying only reloads', async () => {
    let reloads = 0;
    const updates = new Updates(
      { workers: null, settled: () => Promise.resolve(), fetched: () => Promise.resolve([]), reload: () => (reloads += 1), now: () => Temporal.Instant.from('2026-12-22T05:30:00Z') },
      () => assert.fail('nothing can be ready'),
    );
    await updates.start();
    await updates.returned();
    assert.equal(updates.ready, false);
    await updates.apply();
    assert.equal(reloads, 1);
  });

  it('are looked for on coming back to the app, at most once an hour, and being offline is no error', async () => {
    let now = Temporal.Instant.from('2026-12-22T05:30:00Z');
    let looks = 0;
    const registration = Object.assign(new EventTarget(), {
      active: null,
      installing: null,
      waiting: null,
      update: () => {
        looks += 1;
        return Promise.reject(new TypeError('offline'));
      },
    });
    const updates = new Updates(
      { workers: { register: () => Promise.resolve(registration), ready: Promise.resolve(registration) }, settled: () => Promise.resolve(), fetched: () => Promise.resolve([]), reload: () => null, now: () => now },
      () => null,
    );
    await updates.start();
    await updates.returned();
    assert.equal(looks, 0, 'registering has just looked');
    now = now.add({ milliseconds: PRODUCTION_LIMITS.updateCheckMinMs });
    await updates.returned();
    await updates.returned();
    assert.equal(looks, 1);
  });
});
