/**
 * The device's own database (DATA §2): made at the first start with this installation's id in the same
 * upgrade transaction, the profile list and the active profile, and nothing guessed from damage.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DATABASES } from '../../contracts/canonical-identities.ts';
import { isDeviceId } from '../domain/device-id.ts';
import { makeProfileId } from '../domain/profile-id.ts';
import { StorageRefused } from '../domain/store.ts';
import type { ChangeNotice } from '../domain/change-notice.ts';
import { FakeBrowser, settle } from '../../tests/browser/fake-browser.ts';
import { rawOpen } from '../../tests/browser/setup.ts';
import { readAll } from './idb.ts';
import { createStorage } from './storage.ts';

const MAA = makeProfileId('3f9c2b1e7a604d1c8e5b2f90a1c3d4e6');
const PAPA = makeProfileId('0a1b2c3d4e5f60718293a4b5c6d7e8f9');
const AT = '2026-12-07T05:30:00.000Z';

async function rawDevicePut(browser: FakeBrowser, store: string, value: unknown): Promise<void> {
  const database = await rawOpen(browser, DATABASES.device.name);
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(store, 'readwrite');
    transaction.objectStore(store).put(value);
    transaction.addEventListener('complete', () => {
      resolve();
    });
    transaction.addEventListener('abort', () => {
      reject(transaction.error ?? new Error('aborted'));
    });
  });
  database.close();
}

describe('the device database', () => {
  it('is made at the first start with a device id that says what the device is, which never changes', async () => {
    const browser = new FakeBrowser();
    const first = await createStorage(browser.tab()).openDevice();
    assert.ok(first.status === 'open');
    assert.ok(isDeviceId(first.store.device));
    assert.match(first.store.device, /^inst_iphone_safari_[a-z0-9]+_[a-f0-9]{8}$/u);
    assert.equal((await first.store.state()).fresh, true);
    first.store.close();
    browser.clock.advance({ hours: 72 });
    const again = await createStorage(browser.tab()).openDevice();
    assert.ok(again.status === 'open');
    assert.equal(again.store.device, first.store.device);
    assert.equal((await again.store.state()).fresh, false);
  });

  it('adds a profile and makes it active in one write, and tells the other tabs', async () => {
    const browser = new FakeBrowser();
    const storage = createStorage(browser.tab());
    const other = createStorage(browser.tab());
    const heard: ChangeNotice[] = [];
    other.onNotice((notice) => heard.push(notice));
    const opening = await storage.openDevice();
    assert.ok(opening.status === 'open');
    await opening.store.addProfile(MAA, true);
    await opening.store.addProfile(PAPA, false);
    const state = await opening.store.state();
    assert.deepEqual([...state.profiles].sort(), [PAPA, MAA]);
    assert.equal(state.active, MAA);
    await opening.store.setActive(PAPA);
    assert.equal((await opening.store.state()).active, PAPA);
    await assert.rejects(opening.store.addProfile(MAA, false), 'a profile is never added twice');
    await settle();
    assert.deepEqual(heard, [
      { v: 1, database: 'device' },
      { v: 1, database: 'device' },
      { v: 1, database: 'device' },
    ]);
  });

  it('names no active profile from a damaged or dangling marker, and counts profiles it cannot read', async () => {
    const browser = new FakeBrowser();
    const storage = createStorage(browser.tab());
    const opening = await storage.openDevice();
    assert.ok(opening.status === 'open');
    await opening.store.addProfile(MAA, true);
    await rawDevicePut(browser, 'device', { key: 'active', v: 1, profile: PAPA, at: AT });
    await rawDevicePut(browser, 'profiles', { id: 'a newer spelling', v: 2 });
    const state = await opening.store.state();
    assert.equal(state.active, null, 'the marker names a profile that is not on the list');
    assert.equal(state.held, 1);
    await rawDevicePut(browser, 'device', { key: 'active', v: 1, profile: 7, at: AT });
    assert.equal((await opening.store.state()).active, null);
  });

  it('names nobody: a person on its list is a random id, and nothing else', async () => {
    const browser = new FakeBrowser();
    const opening = await createStorage(browser.tab()).openDevice();
    assert.ok(opening.status === 'open');
    await opening.store.addProfile(MAA, true);
    const database = await rawOpen(browser, DATABASES.device.name);
    const stored = await readAll(database.transaction('profiles', 'readonly').objectStore('profiles'));
    database.close();
    assert.deepEqual(stored, [{ id: MAA, v: 1 }]);
  });

  it("stops plainly when this device's id is gone", async () => {
    const browser = new FakeBrowser();
    const first = await createStorage(browser.tab()).openDevice();
    assert.ok(first.status === 'open');
    first.store.close();
    const database = await rawOpen(browser, DATABASES.device.name);
    await new Promise<void>((resolve) => {
      const transaction = database.transaction('device', 'readwrite');
      transaction.objectStore('device').delete('device');
      transaction.addEventListener('complete', () => {
        resolve();
      });
    });
    database.close();
    const again = await createStorage(browser.tab()).openDevice();
    assert.equal(again.status, 'damaged');
  });

  it('reads a device database a newer version laid out, and never writes to it', async () => {
    const browser = new FakeBrowser();
    const first = await createStorage(browser.tab()).openDevice();
    assert.ok(first.status === 'open');
    first.store.close();
    (await rawOpen(browser, DATABASES.device.name, 3, () => undefined)).close();
    const again = await createStorage(browser.tab()).openDevice();
    assert.ok(again.status === 'read-only');
    assert.equal(again.store.device, first.store.device);
    await assert.rejects(
      again.store.addProfile(MAA, true),
      (error: unknown) => error instanceof StorageRefused && error.reason === 'read-only',
    );
  });
});
