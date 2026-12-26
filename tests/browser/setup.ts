/**
 * Shared set-up for the data and app tests: a fake browser with a person's database made the way the
 * app makes it, and raw access to that database, for putting in what an older or newer version, or a
 * damaged disk, would have left.
 */

import assert from 'node:assert/strict';
import { readAll, transactionDone } from '../../source/data/idb.ts';
import { createStorage, type Storage } from '../../source/data/storage.ts';
import { personDatabaseName } from '../../source/data/person-database.ts';
import { openKey, type Sealer } from '../../source/data/sealing.ts';
import type { PersonStoreName } from '../../source/domain/change-notice.ts';
import { isPlainObject } from '../../source/domain/codec.ts';
import type { Envelope } from '../../source/domain/envelope.ts';
import type { AnyKind } from '../../source/domain/kinds.ts';
import { makeProfileId, type ProfileId } from '../../source/domain/profile-id.ts';
import type { SettingValues } from '../../source/domain/settings.ts';
import type { DeviceStore, PersonStore } from '../../source/domain/store.ts';
import { instantText, timeZoneOf } from '../../source/domain/time.ts';
import { TEST_KINDS } from '../fixtures/kinds.ts';
import { asText } from './as-text.ts';
import { FakeBrowser } from './fake-browser.ts';

export const SETTINGS: SettingValues = {
  theme: 'auto',
  lang: 'hi',
  scale: 1.375,
  presentation: 'simple',
  timeZone: timeZoneOf('Asia/Kolkata'),
  figure: 'female-older',
};

export interface Opened {
  readonly browser: FakeBrowser;
  readonly storage: Storage;
  readonly device: DeviceStore;
  readonly person: PersonStore;
  readonly profile: ProfileId;
}

export async function openDevice(storage: Storage): Promise<DeviceStore> {
  const opening = await storage.openDevice();
  assert.ok(opening.status === 'open', opening.status);
  return opening.store;
}

/** A fake browser with one person's database, made as the app makes it (not yet on the device list). */
export async function withPerson(kinds: readonly AnyKind[] = TEST_KINDS, browser = new FakeBrowser(), environment = browser.tab()): Promise<Opened> {
  const storage = createStorage(environment, kinds);
  const device = await openDevice(storage);
  const profile = makeProfileId(environment.randomHex(16));
  const person = await storage.createPerson(profile, device.device, { name: 'Maa', settings: SETTINGS, at: instantText(browser.clock.now) });
  return { browser, storage, device, person, profile };
}

/** Opens a database directly, at whatever version it has, for raw reads and writes. */
export function rawOpen(browser: FakeBrowser, name: string, version?: number, upgrade?: (database: IDBDatabase) => void): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = version === undefined ? browser.indexedDB.open(name) : browser.indexedDB.open(name, version);
    request.addEventListener('upgradeneeded', () => {
      upgrade?.(request.result);
    });
    request.addEventListener('success', () => {
      resolve(request.result);
    });
    request.addEventListener('error', () => {
      reject(request.error ?? new Error('open failed'));
    });
  });
}

/** Every value in a store of the person's database, as stored. */
export async function rawAll(browser: FakeBrowser, profile: ProfileId, store: string): Promise<unknown[]> {
  const database = await rawOpen(browser, personDatabaseName(profile));
  try {
    return [...(await readAll(database.transaction(store, 'readonly').objectStore(store)))];
  } finally {
    database.close();
  }
}

/** The marker that keeps the person's key, as stored. */
export async function keyMarkerOf({ browser, profile }: Pick<Opened, 'browser' | 'profile'>): Promise<Readonly<Record<string, unknown>>> {
  const marker = (await rawAll(browser, profile, 'meta')).filter(isPlainObject).find((entry) => entry['key'] === 'key');
  assert.ok(marker !== undefined);
  return marker;
}

/** Puts values straight into a store of the person's database, as another version or a damaged disk would. */
export async function rawPut(browser: FakeBrowser, profile: ProfileId, store: string, values: readonly unknown[]): Promise<void> {
  const database = await rawOpen(browser, personDatabaseName(profile));
  try {
    const transaction = database.transaction(store, 'readwrite');
    for (const value of values) transaction.objectStore(store).put(value);
    await transactionDone(transaction);
  } finally {
    database.close();
  }
}

/**
 * The browser's encryption, with `before` told of each call and able to change what it is given: to count the keys
 * made, to make ones a test can read, or to see what else is under way.
 */
export function watchedSubtle(before: (method: string, args: readonly unknown[]) => readonly unknown[] | undefined): SubtleCrypto {
  return new Proxy(crypto.subtle, {
    get: (subtle, method) => {
      const real: unknown = Reflect.get(subtle, method);
      if (typeof real !== 'function') return real;
      return (...args: readonly unknown[]): unknown => Reflect.apply(real, subtle, [...(before(String(method), args) ?? args)]);
    },
  });
}

/** What seals and opens with the person's own key, as a version of the app would. */
export async function sealerOf(browser: FakeBrowser, profile: ProfileId): Promise<Sealer> {
  const database = await rawOpen(browser, personDatabaseName(profile));
  const sealer = await openKey(browser.tab(), database, profile);
  database.close();
  assert.ok(sealer !== null && sealer !== 'newer', 'the key works');
  return sealer;
}

/** Puts entries into a store sealed with the person's own key, unjudged, as a newer version, or a faulty one, would. */
export async function plant(browser: FakeBrowser, profile: ProfileId, store: PersonStoreName, entries: readonly Envelope[]): Promise<void> {
  const sealer = await sealerOf(browser, profile);
  await rawPut(browser, profile, store, await Promise.all(entries.map(async (entry) => sealer.sealEntry(store, entry, {}))));
}

/** Deletes a key straight from a store of the person's database. */
export async function rawDelete(browser: FakeBrowser, profile: ProfileId, store: string, key: string): Promise<void> {
  const database = await rawOpen(browser, personDatabaseName(profile));
  try {
    const transaction = database.transaction(store, 'readwrite');
    transaction.objectStore(store).delete(key);
    await transactionDone(transaction);
  } finally {
    database.close();
  }
}

/** Everything in the person's database, as text, to show that something left it untouched. */
export async function snapshot(browser: FakeBrowser, profile: ProfileId): Promise<string> {
  return databaseText(browser, personDatabaseName(profile));
}

/** Everything the browser keeps for the app, as text: every store of every database, and localStorage. */
export async function snapshotAll(browser: FakeBrowser): Promise<string> {
  const names = (await browser.indexedDB.databases()).map((database) => String(database.name)).sort();
  const databases = await Promise.all(names.map(async (name) => `${name} ${await databaseText(browser, name)}`));
  return [...databases, JSON.stringify([...browser.localStorage.values])].join('\n');
}

async function databaseText(browser: FakeBrowser, name: string): Promise<string> {
  const database = await rawOpen(browser, name);
  try {
    const stores = [...database.objectStoreNames];
    const transaction = database.transaction(stores, 'readonly');
    return await asText(await Promise.all(stores.map(async (store) => [store, await readAll(transaction.objectStore(store))])));
  } finally {
    database.close();
  }
}
