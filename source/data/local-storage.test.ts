/**
 * What localStorage holds (DATA §2): the storage-health marker, written after every good write, and one word
 * for light or dark.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { decodeStorageHealth } from '../domain/storage-health.ts';
import { instantText } from '../domain/time.ts';
import { NOTE } from '../../tests/fixtures/kinds.ts';
import { FakeBrowser } from '../../tests/browser/fake-browser.ts';
import { withPerson } from '../../tests/browser/setup.ts';
import { keepStartupTheme } from './startup-theme.ts';

describe('the storage-health marker', () => {
  it('records the counter of the last good write to each person, after it commits', async () => {
    const { browser, person, profile, device } = await withPerson();
    await person.write({ name: 'add', run: async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one' })) });
    const reading = decodeStorageHealth(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth));
    assert.ok(reading.status === 'read');
    assert.equal(reading.value.device, device.device);
    assert.deepEqual(Object.entries(reading.value.profiles), [[profile, { counter: 2, at: instantText(browser.clock.now) }]]);
  });

  it("leaves a newer version's marker untouched, and a write still succeeds without it", async () => {
    const { browser, person } = await withPerson();
    const newer = JSON.stringify({ v: 9, anything: true });
    browser.localStorage.setItem(LOCAL_STORAGE_KEYS.storageHealth, newer);
    await person.write({ name: 'add', run: async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one' })) });
    assert.equal(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth), newer);
    browser.localStorage.blocked = true;
    const written = await person.write({ name: 'add', run: async (tx) => Promise.resolve(tx.create(NOTE, { text: 'two' })) });
    assert.equal(written.counter, 3, 'the data is safe in IndexedDB; the marker is only a safety net');
  });
});

describe('the word for light or dark', () => {
  it('is there only while one is chosen, and a blocked or full storage does no harm', () => {
    const { localStorage } = new FakeBrowser();
    const word = (): string | null => localStorage.getItem(LOCAL_STORAGE_KEYS.theme);
    keepStartupTheme('dark', localStorage);
    assert.equal(word(), 'dark');
    keepStartupTheme('light', localStorage);
    assert.equal(word(), 'light');
    localStorage.full = true;
    keepStartupTheme('dark', localStorage);
    assert.equal(word(), 'light');
    keepStartupTheme('auto', localStorage);
    assert.equal(word(), null);
    localStorage.blocked = true;
    keepStartupTheme('dark', localStorage);
    keepStartupTheme('dark', null);
  });
});
