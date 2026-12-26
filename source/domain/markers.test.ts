/**
 * The small values kept beside the data: the databases' markers, the lines of the device's list of people, the
 * storage-health marker, the browser's answer about keeping the data and the notice to other tabs. Each round-trips, is used
 * whole or not at all, and one from a newer version is held.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readChangeNotice } from './change-notice.ts';
import { makeDeviceId } from './device-id.ts';
import { readActiveMarker, readCounterMarker, readDeviceMarker, readLibraryMarker, readListedProfile, readPersistenceMarker } from './markers.ts';
import { makeProfileId } from './profile-id.ts';
import { decodeStorageHealth, encodeStorageHealth, recordGoodWrite } from './storage-health.ts';
import { instantText } from './time.ts';

const AT = Temporal.Instant.from('2026-12-07T05:30:00Z');
const MOMENT = instantText(AT);
const DEVICE = makeDeviceId({ type: 'iphone', browser: 'safari' }, AT, '3f9c2b1e');
const MAA = makeProfileId('3f9c2b1e7a604d1c8e5b2f90a1c3d4e6');
const PAPA = makeProfileId('0a1b2c3d4e5f60718293a4b5c6d7e8f9');

describe('markers and the list of people', () => {
  it('round-trip, and refuse a wrong field', () => {
    const cases = [
      [readDeviceMarker, { key: 'device', v: 1, id: DEVICE, at: MOMENT }],
      [readActiveMarker, { key: 'active', v: 1, profile: MAA, at: MOMENT }],
      [readLibraryMarker, { key: 'library', v: 1, library: MAA, at: MOMENT }],
      [readCounterMarker, { key: 'counter', v: 1, device: DEVICE, value: 0 }],
      [readListedProfile, { id: MAA, v: 1 }],
    ] as const;
    for (const [read, raw] of cases) {
      const reading = read(raw);
      assert.ok(reading.status === 'read', JSON.stringify(raw));
      assert.deepEqual(reading.entry, raw);
      assert.equal(read({ ...raw, v: 2 }).status, 'held');
      assert.equal(read({ ...raw, extra: 1 }).status, 'held');
    }
    assert.equal(readCounterMarker({ key: 'counter', v: 1, device: DEVICE, value: -1 }).status, 'held');
    assert.equal(readListedProfile({ id: MAA, v: 1, name: 'माँ' }).status, 'held', 'a line that names anyone is not one');
  });
});

describe('the storage-health marker', () => {
  it('stays readable however often a copy is brought back, and never drops the one just saved', () => {
    let marker = recordGoodWrite(null, DEVICE, MAA, 900);
    for (let at = 0; at < 40; at += 1) marker = recordGoodWrite(marker, DEVICE, makeProfileId(at.toString(16).padStart(32, '0')), at + 1);
    const read = decodeStorageHealth(encodeStorageHealth(marker));
    assert.ok(read.status === 'read');
    assert.equal(Object.keys(read.value.profiles).length, 32);
    assert.equal(read.value.profiles[MAA]?.counter, 900);
    assert.equal(read.value.profiles[makeProfileId('27'.padStart(32, '0'))]?.counter, 40);
  });

  it('round-trips, and records each good write against its profile', () => {
    const first = recordGoodWrite(null, DEVICE, MAA, 3);
    const both = recordGoodWrite(first, DEVICE, PAPA, 1);
    const again = recordGoodWrite(both, DEVICE, MAA, 4);
    const reading = decodeStorageHealth(encodeStorageHealth(again));
    assert.ok(reading.status === 'read');
    assert.deepEqual(reading.value, { v: 1, device: DEVICE, profiles: { [MAA]: { counter: 4 }, [PAPA]: { counter: 1 } } });
  });

  it('is held when newer, and unreadable when damaged or too long', () => {
    assert.deepEqual(decodeStorageHealth(null), { status: 'absent' });
    assert.deepEqual(decodeStorageHealth('{"v":2}'), { status: 'newer', v: 2 });
    assert.equal(decodeStorageHealth('{"v":1,').status, 'unreadable');
    assert.equal(decodeStorageHealth(JSON.stringify({ v: 1, device: DEVICE, profiles: { someone: { counter: 1 } } })).status, 'unreadable');
    assert.equal(decodeStorageHealth(`{"v":1,"pad":"${'x'.repeat(9000)}"}`).status, 'unreadable');
  });
});

/** Why an answer is held, or `null` if it is read. */
function whyHeld(raw: unknown): string | null {
  const reading = readPersistenceMarker(raw);
  return reading.status === 'held' ? reading.held.why : null;
}

describe("the browser's answer about keeping the data", () => {
  it('is read as written, held if newer, and unreadable if it is no answer', () => {
    const marker = { key: 'persistence', v: 1, granted: false, at: MOMENT };
    assert.deepEqual(readPersistenceMarker(marker), { status: 'read', entry: marker });
    assert.equal(whyHeld({ ...marker, v: 2 }), 'newer-format');
    assert.equal(whyHeld({ ...marker, granted: 'yes' }), 'unreadable');
  });
});

describe('the notice to other tabs', () => {
  it('reads what this version sends, and ignores anything else', () => {
    const person = { v: 1, database: 'person', profile: MAA, counter: 5, stores: ['facts', 'settings'] };
    assert.deepEqual(readChangeNotice(person), person);
    assert.deepEqual(readChangeNotice({ v: 1, database: 'device' }), { v: 1, database: 'device' });
    for (const message of [{ ...person, v: 2 }, { ...person, stores: ['secrets'] }, { ...person, note: 'x' }, 'changed', null]) {
      assert.equal(readChangeNotice(message), null, JSON.stringify(message));
    }
  });
});
