/**
 * Opening and creating databases (DATA §2): created whole in one upgrade transaction, never re-created
 * empty for someone whose data the browser removed, checked on opening, read but never written when a
 * newer version laid them out, and given up on plainly when blocked.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { IDBObjectStore as FakeIDBObjectStore } from 'fake-indexeddb';
import { DATABASES, LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { readCounterMarker, readLibraryMarker } from '../domain/markers.ts';
import { PROFILE } from '../domain/profile.ts';
import { makeProfileId } from '../domain/profile-id.ts';
import { codeText } from '../domain/sealed.ts';
import { decodeStorageHealth } from '../domain/storage-health.ts';
import { StorageRefused } from '../domain/store.ts';
import { instantText } from '../domain/time.ts';
import { TEST_KINDS } from '../../tests/fixtures/kinds.ts';
import { FakeBrowser } from '../../tests/browser/fake-browser.ts';
import {
  SETTINGS,
  keyMarkerOf,
  rawAll,
  rawDelete,
  rawOpen,
  rawPut,
  sealerOf,
  snapshot,
  snapshotAll,
  watchedSubtle,
  withPerson,
} from '../../tests/browser/setup.ts';
import { openDatabase } from './idb.ts';
import { personDatabaseName } from './person-database.ts';
import { Sealer } from './sealing.ts';
import { createStorage } from './storage.ts';

const NEWER_LAYOUT = FORMAT_LEDGER.layouts.person.current + 1;

describe("creating a person's database", () => {
  it('makes its stores, markers, name and every setting in the one upgrade transaction', async () => {
    const { browser, profile, device, person } = await withPerson();
    const meta = await rawAll(browser, profile, 'meta');
    const library = meta.map(readLibraryMarker).find((reading) => reading.status === 'read');
    const counter = meta.map(readCounterMarker).find((reading) => reading.status === 'read');
    assert.equal(library?.status === 'read' ? library.entry.library : null, profile);
    assert.deepEqual(counter?.status === 'read' ? counter.entry : null, { key: 'counter', v: 1, device: device.device, value: 1 });
    const sealer = await sealerOf(browser, profile);
    const settings = await Promise.all((await rawAll(browser, profile, 'settings')).map(async (raw) => sealer.openEntry('settings', raw)));
    const ids = settings.map((entry): unknown => (typeof entry === 'object' && entry !== null ? Reflect.get(entry, 'id') : null));
    assert.deepEqual(ids.map(String).sort((a, b) => a.localeCompare(b)), ['figure', 'lang', 'presentation', 'scale', 'theme', 'timeZone']);
    for (const entry of settings) {
      assert.ok(typeof entry === 'object' && entry !== null);
      assert.deepEqual(Reflect.get(entry, 'rev'), { [device.device]: 1 }, 'creation is the first save batch');
    }
    const names = await person.read((tx) => tx.list(PROFILE));
    assert.deepEqual(names.entries.map((entry) => [entry.name, entry.rev]), [['Maa', { [device.device]: 1 }]]);
    const health = decodeStorageHealth(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth));
    assert.ok(health.status === 'read');
    assert.equal(health.value.device, device.device);
  });

  it('refuses to create over a database that is there, and leaves it as it was', async () => {
    const { browser, storage, device, profile } = await withPerson();
    const before = await snapshot(browser, profile);
    await assert.rejects(storage.createPerson(profile, device.device, { name: 'Other', settings: SETTINGS, at: instantText(browser.clock.now) }), /already there/u);
    assert.equal(await snapshot(browser, profile), before);
  });
});

describe("a new person's key and name", () => {
  it('are made before the database is, with keys no script can take out, and a name that is not one makes nothing', async () => {
    const opened = await withPerson();
    const { browser, storage, device } = opened;
    const marker = await keyMarkerOf(opened);
    for (const field of ['sealing', 'coding']) {
      const key = marker[field];
      assert.ok(key instanceof CryptoKey && !key.extractable, field);
      await assert.rejects(crypto.subtle.exportKey('raw', key), field);
    }
    const before = await snapshotAll(browser);
    await assert.rejects(
      storage.createPerson(makeProfileId('d'.repeat(32)), device.device, { name: ' Maa', settings: SETTINGS, at: instantText(browser.clock.now) }),
      (error: unknown) => error instanceof StorageRefused && error.reason === 'invalid',
    );
    assert.equal(await snapshotAll(browser), before);
  });
});

async function aes(length: number, extractable: boolean): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length }, extractable, ['encrypt', 'decrypt']);
}

async function hmac(hash: string, length: number, extractable: boolean): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'HMAC', hash, length }, extractable, ['sign']);
}

describe("opening a person's database", () => {
  it('reports a database that is not there as missing, and does not create it', async () => {
    const browser = new FakeBrowser();
    const storage = createStorage(browser.tab(), TEST_KINDS);
    const deviceOpening = await storage.openDevice();
    assert.ok(deviceOpening.status === 'open');
    const profile = makeProfileId('a'.repeat(32));
    const opening = await storage.openPerson(profile, deviceOpening.store.device);
    assert.equal(opening.status, 'missing');
    const names = (await browser.indexedDB.databases()).map((database) => database.name);
    assert.ok(!names.includes(personDatabaseName(profile)), `${JSON.stringify(names)} has no database for the missing person`);
  });

  it('stops plainly when a marker that creation wrote is gone or wrong', async () => {
    for (const damage of ['library', 'counter', 'wrong-owner'] as const) {
      const { browser, storage, device, profile } = await withPerson();
      if (damage === 'wrong-owner') {
        await rawPut(browser, profile, 'meta', [{ key: 'library', v: 1, library: makeProfileId('b'.repeat(32)), at: '2026-12-07T05:30:00.000Z' }]);
      } else {
        await rawDelete(browser, profile, 'meta', damage);
      }
      const opening = await storage.openPerson(profile, device.device);
      assert.equal(opening.status, 'damaged', damage);
    }
  });

  it('is not taken for damaged when a newer version wrote one of its markers', async () => {
    const { browser, storage, device, profile } = await withPerson();
    await rawPut(browser, profile, 'meta', [{ key: 'counter', v: 2, value: 'x' }]);
    assert.equal((await storage.openPerson(profile, device.device)).status, 'old-layout');
  });

  it('stops plainly, changes nothing and makes no key when the key is gone, spoilt, of the wrong type or not theirs', async () => {
    const other = await withPerson();
    const theirs = await keyMarkerOf(other);
    const wrong: unknown = await crypto.subtle.generateKey({ name: 'AES-CTR', length: 256 }, false, ['encrypt', 'decrypt']);
    const cases: readonly (readonly [string, (mine: Readonly<Record<string, unknown>>) => unknown])[] = [
      ['gone', () => null],
      ['empty', () => ({ key: 'key' })],
      ['in a newer format', (mine) => ({ ...mine, v: 2 })],
      ['another id', (mine) => ({ ...mine, id: 'f'.repeat(32) })],
      ['another person’s, whole', () => theirs],
      ['another person’s for sealing', (mine) => ({ ...mine, sealing: theirs['sealing'] })],
      ['another person’s for coding', (mine) => ({ ...mine, coding: theirs['coding'] })],
      ['the two exchanged', (mine) => ({ ...mine, sealing: mine['coding'], coding: mine['sealing'] })],
      ['of the wrong type', (mine) => ({ ...mine, sealing: wrong })],
      ['no key but text', (mine) => ({ ...mine, sealing: 'a key' })],
      ['its own, but another’s proof', (mine) => ({ ...mine, proof: theirs['proof'] })],
      ['its own, without proof', (mine) => ({ ...mine, proof: {} })],
    ];
    for (const [what, damage] of cases) {
      const opened = await withPerson();
      const { browser, profile, device } = opened;
      const replaced = damage(await keyMarkerOf(opened));
      if (replaced === null) await rawDelete(browser, profile, 'meta', 'key');
      else await rawPut(browser, profile, 'meta', [replaced]);
      const before = await snapshotAll(browser);
      const made: string[] = [];
      const subtle = watchedSubtle((method) => {
        made.push(method);
        return undefined;
      });
      const opening = await createStorage({ ...browser.tab(), subtle }, TEST_KINDS).openPerson(profile, device.device);
      assert.equal(opening.status, what === 'in a newer format' ? 'old-layout' : 'no-key', what);
      assert.ok(!made.includes('generateKey') && !made.includes('encrypt'), `${what}: no key is made`);
      assert.equal(await snapshotAll(browser), before, `${what}: nothing is changed`);
    }
  });

  it('takes no key that works but is weaker than the app makes, or could be taken out', async () => {
    const cases: readonly (readonly [string, CryptoKey, CryptoKey, string])[] = [
      ['as the app makes them', await aes(256, false), await hmac('SHA-256', 256, false), 'open'],
      ['a sealing key that can be taken out', await aes(256, true), await hmac('SHA-256', 256, false), 'no-key'],
      ['a short sealing key', await aes(128, false), await hmac('SHA-256', 256, false), 'no-key'],
      ['a coding key that can be taken out', await aes(256, false), await hmac('SHA-256', 256, true), 'no-key'],
      ['a short coding key', await aes(256, false), await hmac('SHA-256', 8, false), 'no-key'],
      ['an old hash', await aes(256, false), await hmac('SHA-1', 256, false), 'no-key'],
    ];
    for (const [what, sealing, coding, expected] of cases) {
      const opened = await withPerson();
      const { browser, profile, device } = opened;
      const { id } = await keyMarkerOf(opened);
      assert.ok(typeof id === 'string');
      // Its proof is made with it, so only what the key is tells it apart.
      const sealer = new Sealer(browser.tab(), id, { sealing, coding });
      const kind = await sealer.code(codeText('kind', 'key'));
      const sealed = await sealer.seal('meta', { id: profile, v: 1, kind }, { id }, {});
      await rawPut(browser, profile, 'meta', [{ key: 'key', v: 1, id, sealing, coding, proof: { kind, sealed } }]);
      assert.equal((await createStorage(browser.tab(), TEST_KINDS).openPerson(profile, device.device)).status, expected, what);
    }
  });

  it('stops plainly when the browser cannot give the key back, as after an iPhone is restored from a backup', async () => {
    const { browser, profile, device } = await withPerson();
    const original: unknown = Reflect.get(FakeIDBObjectStore.prototype, 'get');
    assert.ok(typeof original === 'function');
    Reflect.set(FakeIDBObjectStore.prototype, 'get', function patched(this: unknown, ...args: unknown[]): unknown {
      if (args[0] === 'key') throw new DOMException('The key could not be read.', 'DataError');
      const request: unknown = Reflect.apply(original, this, args);
      return request;
    });
    try {
      const opening = await createStorage(browser.tab(), TEST_KINDS).openPerson(profile, device.device);
      assert.equal(opening.status, 'no-key');
    } finally {
      Reflect.set(FakeIDBObjectStore.prototype, 'get', original);
    }
    assert.equal((await createStorage(browser.tab(), TEST_KINDS).openPerson(profile, device.device)).status, 'open', 'and nothing was lost by it');
  });

  it('leaves a database from before encryption exactly as it was, and says it is an older layout', async () => {
    const { browser, storage, device } = await withPerson();
    const profile = makeProfileId('c'.repeat(32));
    const old = await rawOpen(browser, personDatabaseName(profile), 1, (database) => {
      database.createObjectStore('records', { keyPath: 'id' }).add({ id: 'a', text: 'readable' });
    });
    old.close();
    const before = await snapshotAll(browser);
    assert.deepEqual(await storage.openPerson(profile, device.device), { status: 'old-layout', layout: 1 });
    await assert.rejects(storage.createPerson(profile, device.device, { name: 'Maa', settings: SETTINGS, at: instantText(browser.clock.now) }));
    assert.equal(await snapshotAll(browser), before);
  });

  it('reads a database a newer version laid out, and never writes to it', async () => {
    const { browser, storage, device, profile, person } = await withPerson();
    person.close();
    const newer = await rawOpen(browser, personDatabaseName(profile), NEWER_LAYOUT, (database) => {
      database.createObjectStore('future', { keyPath: 'id' });
    });
    newer.close();
    const before = await snapshot(browser, profile);
    const opening = await storage.openPerson(profile, device.device);
    assert.ok(opening.status === 'read-only', opening.status);
    assert.equal(opening.layout, NEWER_LAYOUT);
    assert.equal((await opening.store.read((tx) => tx.setting('lang')))?.value, 'hi');
    await assert.rejects(
      opening.store.write({ name: 'try', run: async (tx) => tx.setSetting('lang', 'en', await tx.setting('lang')) }),
      (error: unknown) => error instanceof StorageRefused && error.reason === 'read-only',
    );
    assert.equal(await snapshot(browser, profile), before);
  });

  it('closes its connection when another tab upgrades the database', async () => {
    const { browser, profile, person } = await withPerson();
    const newer = await rawOpen(browser, personDatabaseName(profile), NEWER_LAYOUT, () => undefined);
    newer.close();
    await assert.rejects(person.counter(), /closed/u);
  });
});

describe('opening any database', () => {
  it('gives up on a blocked upgrade and says so, rather than waiting', async () => {
    const browser = new FakeBrowser();
    const holder = await rawOpen(browser, 'held', 1, () => undefined);
    const outcome = await openDatabase(browser.tab(), 'held', 2, () => 'create');
    assert.equal(outcome.status, 'blocked');
    holder.close();
  });

  it('tries once more after a time-out, then reports it, and closes a late success', async () => {
    const browser = new FakeBrowser({ immediateTimeouts: true });
    let upgrades = 0;
    const outcome = await openDatabase(browser.tab(), 'slow', 1, () => {
      upgrades += 1;
      return 'create';
    });
    // The time limit runs out before the database can answer, on both attempts.
    assert.equal(outcome.status, 'timeout');
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    assert.equal(upgrades, 1, 'the first attempt went on in the background and made the database; the second found it');
    // The late successes were closed, so nothing holds the database: an upgrade is not blocked.
    const after = await openDatabase(new FakeBrowser().tab(), 'unrelated', 1, () => 'create');
    assert.equal(after.status, 'opened');
    const upgraded = await rawOpen(browser, 'slow', 2, () => undefined);
    assert.equal(upgraded.version, 2);
    upgraded.close();
  });

  it("refuses an upgrade it does not know, leaving an older database exactly as it was", async () => {
    const browser = new FakeBrowser();
    const old = await rawOpen(browser, DATABASES.device.name, 1, (database) => {
      database.createObjectStore('ancient');
    });
    old.close();
    const outcome = await openDatabase(browser.tab(), DATABASES.device.name, 2, (_database, _transaction, from) => (from === 0 ? 'create' : 'refuse'));
    assert.deepEqual(outcome, { status: 'refused', from: 1 });
    const again = await rawOpen(browser, DATABASES.device.name);
    assert.equal(again.version, 1);
    assert.deepEqual([...again.objectStoreNames], ['ancient']);
    again.close();
  });
});
