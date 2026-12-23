/**
 * Start-up (DATA §2): the device's database and the person's decide; the mirror is never read as the
 * truth; data the browser removed is said plainly; nothing is guessed.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { encodeStartupMirror, STARTUP_MIRROR_FORMAT } from '../domain/startup-mirror.ts';
import { isPlainObject } from '../domain/codec.ts';
import { makeProfileId, type ProfileId } from '../domain/profile-id.ts';
import { instantText, timeZoneOf } from '../domain/time.ts';
import { transactionDone } from '../data/idb.ts';
import { createStorage } from '../data/storage.ts';
import { personDatabaseName } from '../data/person-database.ts';
import { FakeBrowser } from '../../tests/browser/fake-browser.ts';
import { plant, rawAll, rawDelete, rawOpen, rawPut, snapshotAll, watchedSubtle } from '../../tests/browser/setup.ts';
import { createProfile } from './profiles.ts';
import { startUp } from './start-up.ts';
import { mirrorFrom } from './mirror.ts';

const KOLKATA = timeZoneOf('Asia/Kolkata');

async function deviceWithMaa(browser = new FakeBrowser()): Promise<{ browser: FakeBrowser; profile: ProfileId }> {
  const storage = createStorage(browser.tab());
  const opening = await storage.openDevice();
  assert.ok(opening.status === 'open');
  const made = await createProfile(
    storage,
    opening.store,
    { name: 'Maa', lang: 'hi', presentation: 'simple', timeZone: KOLKATA, theme: 'dark', scale: 1.375 },
    browser.clock.now,
    () => '3f9c2b1e7a604d1c8e5b2f90a1c3d4e6',
  );
  made.person.close();
  opening.store.close();
  return { browser, profile: made.profile.id };
}

function deleteDatabase(browser: FakeBrowser, name: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = browser.indexedDB.deleteDatabase(name);
    request.addEventListener('success', () => {
      resolve();
    });
    request.addEventListener('error', () => {
      reject(request.error ?? new Error('delete failed'));
    });
  });
}

/** Changes the device's database directly, as damage or another version would. */
async function deviceChange(browser: FakeBrowser, store: string, change: (store: IDBObjectStore) => void): Promise<void> {
  const database = await rawOpen(browser, 'sucharyam');
  const transaction = database.transaction(store, 'readwrite');
  change(transaction.objectStore(store));
  await transactionDone(transaction);
  database.close();
}

async function deviceDelete(browser: FakeBrowser, store: string, key: string): Promise<void> {
  await deviceChange(browser, store, (from) => {
    from.delete(key);
  });
}

async function addPapa(browser: FakeBrowser): Promise<ProfileId> {
  const storage = createStorage(browser.tab());
  const opening = await storage.openDevice();
  assert.ok(opening.status === 'open');
  const input = { name: 'Papa', lang: 'en', presentation: 'everything', timeZone: KOLKATA } as const;
  const made = await createProfile(storage, opening.store, input, browser.clock.now, () => '0a1b2c3d4e5f60718293a4b5c6d7e8f9');
  made.person.close();
  opening.store.close();
  return made.profile.id;
}

describe('start-up', () => {
  it('is the first run on a device with nothing on it and nothing known before', async () => {
    const browser = new FakeBrowser();
    const started = await startUp(createStorage(browser.tab()));
    assert.equal(started.status, 'first-run');
  });

  it('opens the active person and reads their settings from their database', async () => {
    const { browser, profile } = await deviceWithMaa();
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'ready', started.status);
    assert.deepEqual(started.profile, { id: profile, name: 'Maa' }, 'the name is read from their database');
    assert.deepEqual(started.settings, { theme: 'dark', lang: 'hi', scale: 1.375, presentation: 'simple', timeZone: KOLKATA });
    assert.deepEqual(started.notices, []);
    assert.equal(started.mirror, 'kept', 'making the profile already wrote the mirror');
  });

  it('never reads the mirror as the truth: a mirror that disagrees is rewritten from the database', async () => {
    const { browser, profile } = await deviceWithMaa();
    const stranger = makeProfileId('deadbeef'.repeat(4));
    const lie = encodeStartupMirror({ v: STARTUP_MIRROR_FORMAT, theme: 'light', lang: 'en', scale: 2, presentation: 'gym', profile: stranger });
    browser.localStorage.setItem(LOCAL_STORAGE_KEYS.startupMirror, lie);

    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'ready');
    assert.equal(started.profile.id, profile, 'the device database says who is using the app');
    const { settings } = started;
    assert.ok(settings !== null);
    assert.equal(settings.theme, 'dark', "the person's database says how it looks");
    assert.equal(started.mirror, 'written');
    assert.equal(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.startupMirror), encodeStartupMirror(mirrorFrom(settings, profile)));
  });

  it('is the first run, not a guess, when only a mirror is left: no profile is taken from it', async () => {
    const browser = new FakeBrowser();
    const someone = makeProfileId('deadbeef'.repeat(4));
    browser.localStorage.setItem(
      LOCAL_STORAGE_KEYS.startupMirror,
      encodeStartupMirror({ v: STARTUP_MIRROR_FORMAT, theme: 'dark', lang: 'hi', scale: 1.375, presentation: 'simple', profile: someone }),
    );
    const started = await startUp(createStorage(browser.tab()));
    assert.equal(started.status, 'first-run');
  });

  it("says the browser cleared a person's data when their database is gone but the marker says it existed", async () => {
    const { browser, profile } = await deviceWithMaa();
    await deleteDatabase(browser, personDatabaseName(profile));
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'cleared', started.status);
    assert.deepEqual(started.lost, [profile]);
  });

  it('says the browser cleared everything when the device database is new but the marker says data existed', async () => {
    const { browser, profile } = await deviceWithMaa();
    await deleteDatabase(browser, 'sucharyam');
    await deleteDatabase(browser, personDatabaseName(profile));
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'cleared', started.status);
    assert.deepEqual(started.lost, [profile]);
  });

  it('notices a database that holds fewer saves than this device last made', async () => {
    const { browser, profile } = await deviceWithMaa();
    const raw = browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth);
    assert.ok(raw !== null);
    browser.localStorage.setItem(LOCAL_STORAGE_KEYS.storageHealth, raw.replace('"counter":1', '"counter":9'));
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'ready');
    assert.deepEqual(started.notices, ['behind']);
    assert.equal(started.profile.id, profile);
  });

  it('holds settings in a newer format: no mirror is written from a guess', async () => {
    const { browser, profile } = await deviceWithMaa();
    const before = browser.localStorage.getItem(LOCAL_STORAGE_KEYS.startupMirror);
    browser.localStorage.setItem(LOCAL_STORAGE_KEYS.startupMirror, '{"v":1,"theme":');
    await plant(browser, profile, 'settings', [{ id: 'theme', kind: 'setting', v: 2, at: instantText(browser.clock.now), rev: {} }]);
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'ready');
    assert.equal(started.settings, null);
    assert.deepEqual(started.held, ['theme']);
    assert.deepEqual(started.notices, ['settings-held']);
    assert.equal(started.mirror, null);
    assert.notEqual(before, null);
    assert.equal(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.startupMirror), '{"v":1,"theme":', 'left as it was');
  });

  it('stops plainly, changing nothing, when the person database is damaged', async () => {
    const { browser, profile } = await deviceWithMaa();
    await rawDelete(browser, profile, 'meta', 'counter');
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'stopped');
    assert.equal(started.where, 'person');
    assert.equal(started.reason, 'damaged');
  });

  it('stops plainly, with everything as it was, when the key is gone, and makes no other', async () => {
    const { browser, profile } = await deviceWithMaa();
    await rawDelete(browser, profile, 'meta', 'key');
    const before = await snapshotAll(browser);
    const subtle = watchedSubtle((method) => assert.fail(`nothing can be done without the key, but ${method} was tried`));
    const started = await startUp(createStorage({ ...browser.tab(), subtle }));
    assert.ok(started.status === 'stopped', started.status);
    assert.deepEqual([started.where, started.reason], ['person', 'damaged']);
    assert.match(started.detail, /key/u);
    assert.equal(await snapshotAll(browser), before);
  });

  it('stops plainly when the name is gone, and opens nothing under a made-up one', async () => {
    const { browser, profile } = await deviceWithMaa();
    for (const raw of (await rawAll(browser, profile, 'records')).filter(isPlainObject)) await rawDelete(browser, profile, 'records', String(raw['id']));
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'stopped', started.status);
    assert.deepEqual([started.where, started.reason], ['person', 'damaged']);
  });

  it('holds a name in a newer format as it holds such a setting: nothing is opened, guessed or changed', async () => {
    const { browser, profile } = await deviceWithMaa();
    const [name] = (await rawAll(browser, profile, 'records')).filter(isPlainObject);
    await rawPut(browser, profile, 'records', [{ ...name, v: 2 }]);
    const before = await snapshotAll(browser);
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'ready' && started.settings === null);
    assert.deepEqual([started.profile, started.held, started.notices, started.mirror], [{ id: profile }, ['name'], ['settings-held'], null]);
    assert.equal(await snapshotAll(browser), before);
  });

  it('is never a first run while the device lists someone this version cannot read, nor someone else’s turn', async () => {
    const { browser, profile } = await deviceWithMaa();
    await deviceChange(browser, 'profiles', (list) => {
      list.put({ id: profile, v: 2 });
    });
    const before = await snapshotAll(browser);
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'stopped', started.status);
    assert.deepEqual([started.where, started.reason], ['device', 'damaged']);
    assert.equal(await snapshotAll(browser), before);

    // Papa, whom it can read, is offered, not opened as if it were he who uses the app.
    await addPapa(browser);
    await deviceDelete(browser, 'device', 'active');
    const offered = await startUp(createStorage(browser.tab()));
    assert.ok(offered.status === 'choose', offered.status);
    assert.deepEqual(offered.profiles.map(({ name }) => name), ['Papa']);
  });

  it('offers only those whose database opens, and says why when none does', async () => {
    const { browser, profile } = await deviceWithMaa();
    const papa = await addPapa(browser);
    await deviceDelete(browser, 'device', 'active');
    await rawDelete(browser, profile, 'meta', 'key');
    const offered = await startUp(createStorage(browser.tab()));
    assert.ok(offered.status === 'choose', offered.status);
    assert.deepEqual(offered.profiles, [{ id: papa, name: 'Papa' }]);
    await rawDelete(browser, papa, 'meta', 'key');
    const none = await startUp(createStorage(browser.tab()));
    assert.ok(none.status === 'stopped', none.status);
    assert.deepEqual([none.where, none.reason], ['person', 'damaged']);
  });

  it('asks who is using the app when several profiles are listed and none is active', async () => {
    const { browser } = await deviceWithMaa();
    await addPapa(browser);
    await deviceDelete(browser, 'device', 'active');
    const started = await startUp(createStorage(browser.tab()));
    assert.ok(started.status === 'choose', started.status);
    assert.deepEqual(started.profiles.map(({ name }) => name).sort(), ['Maa', 'Papa']);
  });
});
