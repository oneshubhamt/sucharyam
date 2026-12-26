/**
 * Save and restore for the family (PLAN §14; DATA §2), over the real data layer: everything comes back whole on an empty
 * phone; what was there is kept, and can be gone back to; and a file that is damaged, newer or opened by the wrong code
 * changes nothing at all.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { ringAt } from '../core/reminders.ts';
import { isPlainObject } from '../domain/codec.ts';
import { COPY_CODE_KIND, typedCode, type CopyCode } from '../domain/copy-code.ts';
import { makeDeviceId } from '../domain/device-id.ts';
import { KINDS } from '../domain/kinds-table.ts';
import { canonicalJson } from '../domain/kinds.ts';
import { occurrenceKey } from '../domain/occurrence.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import type { SavedPerson } from '../domain/saved-person.ts';
import { isClockTime } from '../domain/reminders.ts';
import { StorageRefused, type DeviceStore, type Everything, type LockedCopy, type StoragePort } from '../domain/store.ts';
import { dayText, instantText } from '../domain/time.ts';
import { filesOver } from '../data/files/files.ts';
import { createStorage } from '../data/storage.ts';
import { FakeBrowser } from '../../tests/browser/fake-browser.ts';
import { openDevice, plant, rawAll, rawPut, snapshotAll, withPerson, type Opened } from '../../tests/browser/setup.ts';
import { bringBackWith, type BringBack } from './bring-back.ts';
import { ErrorLog } from './diagnostics.ts';
import type { MadeFile } from './files.ts';
import { recordAnswer, recordMeasure, saveProgramme } from './programme.ts';
import { noteReminders, readReminders } from './reminders.ts';
import { Session } from './session.ts';
import { startUp } from './start-up.ts';

const TODAY = dayText(Temporal.PlainDate.from('2026-12-07'));
const PLAN = { id: 'before-surgery', version: 1 } as const;

/** Someone using the app on their phone, with a few days of answers. */
async function using(browser = new FakeBrowser()): Promise<{ readonly opened: Opened; readonly session: Session }> {
  const opened = await withPerson(KINDS, browser);
  await opened.device.takeOver(opened.profile, []);
  const session = new Session({ ...opened, profile: { id: opened.profile, name: 'Maa' }, now: () => browser.clock.now, errors: new ErrorLog() });
  await session.run(null, saveProgramme({ plan: PLAN, level: 2, from: TODAY }));
  for (const item of ['heel-slide-2', 'walk-2']) {
    await session.run(null, recordAnswer({ occ: occurrenceKey(item, TODAY, 'any-time'), day: TODAY, plan: PLAN, exercise: { id: 'heel-slide', version: 1 } }, { state: 'done', pain: 1 }));
  }
  await session.run(null, recordMeasure('pain', 3, TODAY));
  return { opened, session };
}

/** Bringing back on some phone, and how often the app was told to start again there. */
function wayOn(browser: FakeBrowser, storage: StoragePort, device: DeviceStore, instead: readonly ProfileId[]): { readonly way: BringBack; readonly started: () => number } {
  let started = 0;
  const way = bringBackWith({ storage, device, instead, random: browser.tab().randomHex, settled: async () => Promise.resolve(), startAgain: () => { started += 1; } });
  return { way, started: () => started };
}

async function openedCopy(way: BringBack, { text, code }: MadeFile & { readonly code: CopyCode }): Promise<SavedPerson> {
  const copy = await way.read(text);
  assert.ok(copy.status === 'read', copy.status);
  const saved = await way.open(copy.value, code);
  assert.ok(saved?.status === 'read');
  return saved.value;
}

const contentOf = ({ records, facts, settings }: Everything): string => canonicalJson([records, facts, settings].map((entries) => [...entries].sort((a, b) => (a.id < b.id ? -1 : 1))));

describe('a saved copy', () => {
  it('comes back whole on an empty phone, and the app opens as that person', async () => {
    const { opened, session } = await using();
    const made = await session.makeCopy(TODAY);
    assert.equal(made.name, 'Sucharyam-2026-12-07.txt', 'its name is the app and the day');
    const before = await opened.person.everything();

    const phone = new FakeBrowser();
    const storage = createStorage(phone.tab());
    const device = await openDevice(storage);
    const { way, started } = wayOn(phone, storage, device, []);
    await way.putBack(await openedCopy(way, made));
    assert.equal(started(), 1);
    device.close();

    const start = await startUp(storage);
    assert.ok(start.status === 'ready' && start.settings !== null);
    assert.equal(start.profile.name, 'Maa');
    assert.deepEqual(start.notices, []);
    assert.equal(contentOf(await start.person.everything()), contentOf(before), 'every entry, with its id, times and version vector');
    // The new phone writes on, and the same code opens its copies.
    const next = new Session({ storage, device: start.device, person: start.person, profile: start.profile, now: () => phone.clock.now, errors: new ErrorLog() });
    await next.run(null, recordMeasure('pain', 5, TODAY));
    assert.equal((await next.makeCopy(TODAY)).code, made.code, 'a code that was written down never changes');
  });

  it('put back on the same phone takes the place of what is there, which is kept as it was and can be gone back to', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, person, profile } = opened;
    const saved = await session.makeCopy(TODAY);
    await session.run(null, recordMeasure('pain', 9, TODAY));
    const now = contentOf(await person.everything());
    const { way } = wayOn(browser, storage, device, [profile]);
    assert.deepEqual(await way.kept(), []);
    await way.putBack(await openedCopy(way, saved));

    const { active, profiles } = await device.state();
    assert.ok(active !== null && active !== profile);
    assert.deepEqual(profiles, [active]);
    assert.deepEqual((await way.kept()).map(({ id, name }) => [id, name]), [[profile, 'Maa']]);
    const restored = await storage.openPerson(active, device.device);
    assert.ok(restored.status === 'open');
    // Its next save is numbered after everything this phone ever wrote into the copy, so no two saves share a number.
    const highest = Math.max(...[...(await restored.store.everything()).facts].map(({ rev }) => rev[device.device] ?? 0));
    assert.ok((await restored.store.counter()) > highest);

    const back = wayOn(browser, storage, device, [active]);
    await back.way.goBack(profile);
    assert.equal((await device.state()).active, profile);
    assert.equal(contentOf(await person.everything()), now, 'what was here before is as it was left');
    assert.deepEqual((await back.way.kept()).map(({ id }) => id), [active], 'and the copy is kept in its turn');
  });

  it('changes nothing when it is damaged, newer, another file, or its code is wrong', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, profile } = opened;
    const { text, code } = await session.makeCopy(TODAY);
    const before = await snapshotAll(browser);
    const { way, started } = wayOn(browser, storage, device, [profile]);
    assert.equal((await way.read(text.slice(0, -100))).status, 'damaged');
    assert.equal((await way.read(`${text.slice(0, 900)}AAAA${text.slice(904)}`)).status, 'damaged');
    assert.equal((await way.read(text.replace('"v":1', '"v":2'))).status, 'newer');
    assert.equal((await way.read('a letter')).status, 'other');
    const copy = await way.read(text);
    assert.ok(copy.status === 'read');
    const wrong = typedCode(code.replace(/^./u, (digit) => String((Number(digit) + 1) % 10)));
    assert.ok(wrong !== null);
    assert.equal(await way.open(copy.value, wrong), null);
    assert.equal(started(), 0);
    assert.equal(await snapshotAll(browser), before);
  });

  it('is refused whole for one entry that is damaged or from a newer version, though the file itself is sound', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, person } = opened;
    const { code } = await session.makeCopy(TODAY);
    const { records, facts, settings } = await person.everything();
    const whole = { saved: instantText(browser.clock.now), leftOut: 0, records, facts, settings };
    const files = filesOver(browser.tab(), KINDS);
    const reading = async (content: object): Promise<string> => {
      const forged: SavedPerson = Object.assign({ ...whole }, content);
      const copy = await storage.files.readCopy((await files.lockCopy(forged, code)).text);
      assert.ok(copy.status === 'read');
      const inside = await copy.value.open(code);
      assert.ok(inside !== null);
      return inside.status;
    };
    assert.equal(await reading({}), 'read');
    const [fact] = facts;
    assert.ok(fact !== undefined);
    assert.equal(await reading({ facts: [{ ...fact, v: 2 }] }), 'newer');
    assert.equal(await reading({ facts: [{ ...fact, kind: 'meal' }] }), 'newer');
    assert.equal(await reading({ facts: [{ ...fact, state: 'missed' }] }), 'damaged');
    assert.equal(await reading({ facts: [null] }), 'damaged');
    assert.equal(await reading({ facts: [{ ...fact, rev: { [device.device]: Number.MAX_SAFE_INTEGER - 1 } }] }), 'damaged', 'nothing could be saved after it');
    const others: Record<string, number> = {};
    for (let at = 0; at < PRODUCTION_LIMITS.versionVectorMaxDevices; at += 1) others[makeDeviceId({ type: 'android', browser: 'chrome' }, browser.clock.now, at.toString(16).padStart(8, '0'))] = 1;
    assert.equal(await reading({ facts: [{ ...fact, rev: others }] }), 'damaged', 'with no room for this phone');
    assert.equal(await reading({ facts: [fact, fact] }), 'damaged');
    assert.equal(await reading({ records: records.filter(({ kind }) => kind !== 'profile') }), 'damaged');
    assert.equal(await reading({ settings: settings.filter(({ id }) => id !== 'lang') }), 'damaged');
    assert.equal(await reading({ extra: true }), 'damaged');
  });

  it('leaves nothing behind, and everybody where they were, when the disk is full half-way', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, profile } = opened;
    const made = await session.makeCopy(TODAY);
    const { way, started } = wayOn(browser, storage, device, [profile]);
    const saved = await openedCopy(way, made);
    const before = await snapshotAll(browser);
    // Two entries under one id cannot both be stored, so the transaction fails as a full disk makes it fail.
    const [first] = saved.facts;
    assert.ok(first !== undefined);
    await assert.rejects(way.putBack({ ...saved, facts: [...saved.facts, first] }));
    assert.equal(started(), 0);
    assert.equal(await snapshotAll(browser), before);
  });

  it('takes nobody else’s place: a page left behind by another starts again as whoever is there now', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, person, profile } = opened;
    const made = await session.makeCopy(TODAY);
    const [here, there] = [wayOn(browser, storage, device, [profile]), wayOn(browser, storage, device, [profile])];
    const saved = await openedCopy(here.way, made);
    await here.way.putBack(saved);
    const now = await device.state();
    await there.way.putBack(saved);
    assert.equal(there.started(), 1);
    assert.deepEqual(await device.state(), now);
    // Even when both pages asked before either had finished.
    const both = [wayOn(browser, storage, device, now.profiles), wayOn(browser, storage, device, now.profiles)];
    await Promise.all(both.map(async ({ way }) => way.putBack(saved)));
    const after = await device.state();
    assert.equal(after.profiles.length, 1);
    assert.deepEqual(after.kept.map(({ profile: id }) => id), [...now.profiles, profile]);
    const people = (await browser.indexedDB.databases()).filter(({ name }) => name?.includes('prof_') === true);
    assert.equal(people.length, 3, 'and what lost the race left no database behind');
    person.close();
  });

  it('put back on an empty phone from two pages at once leaves one person there', async () => {
    const { session } = await using();
    const made = await session.makeCopy(TODAY);
    const phone = new FakeBrowser();
    const storage = createStorage(phone.tab());
    const device = await openDevice(storage);
    const both = [wayOn(phone, storage, device, []), wayOn(phone, storage, device, [])];
    const saved = await openedCopy(wayOn(phone, storage, device, []).way, made);
    await Promise.all(both.map(async ({ way }) => way.putBack(saved)));
    assert.equal((await device.state()).profiles.length, 1);
    assert.deepEqual(both.map(({ started }) => started()), [1, 1]);
  });

  it('counts its saves on from the highest number this phone has given, wherever that was', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, person, profile } = opened;
    const made = await session.makeCopy(TODAY);
    for (const pain of [5, 6, 7]) await session.run(null, recordMeasure('pain', pain, TODAY));
    const highest = await person.counter();
    const { way } = wayOn(browser, storage, device, [profile]);
    await way.putBack(await openedCopy(way, made));
    const start = await startUp(storage);
    assert.ok(start.status === 'ready');
    assert.ok((await start.person.counter()) > highest);
  });

  it('knows nothing of a calendar on another phone, though the old one’s was given the reminders', async () => {
    const { opened, session } = await using();
    const time: unknown = '08:00';
    assert.ok(isClockTime(time));
    await session.run(null, noteReminders([ringAt('morning', time, undefined)]));
    assert.equal((await session.reminders()).length, 1);
    const made = await session.makeCopy(TODAY);
    const phone = new FakeBrowser();
    const storage = createStorage(phone.tab());
    const { way } = wayOn(phone, storage, await openDevice(storage), []);
    await way.putBack(await openedCopy(way, made));
    const start = await startUp(storage);
    assert.ok(start.status === 'ready');
    assert.deepEqual(await start.person.read(readReminders), []);
    // On the phone whose calendar it is, it still is.
    const back = wayOn(opened.browser, opened.storage, opened.device, [opened.profile]);
    await back.way.putBack(await openedCopy(back.way, made));
    const same = await startUp(opened.storage);
    assert.ok(same.status === 'ready');
    assert.equal((await same.person.read(readReminders)).length, 1);
  });

  it('is made with a new code where the old one is damaged: that alone keeps nobody from a copy', async () => {
    const { opened, session } = await using();
    const { browser, storage, device, profile, person } = opened;
    const { code } = await session.makeCopy(TODAY);
    const [entry] = (await person.read((tx) => tx.list(COPY_CODE_KIND))).entries;
    assert.ok(entry !== undefined);
    await rawPut(browser, profile, 'records', [{ ...(await rawAll(browser, profile, 'records')).filter(isPlainObject).find(({ id }) => id === entry.id), id: entry.id, data: 'damaged' }]);
    const again = await session.makeCopy(TODAY);
    assert.notEqual(again.code, code);
    assert.equal(again.leftOut, 1);
    const { way } = wayOn(browser, storage, device, [profile]);
    assert.equal((await openedCopy(way, again)).facts.length, 3);
  });

  it('is not made while something here is from a newer version, and says how much could not be read', async () => {
    const { opened, session } = await using();
    const { browser, profile, person } = opened;
    const [fact] = (await person.everything()).facts;
    assert.ok(fact !== undefined);
    const [raw] = (await rawAll(browser, profile, 'facts')).filter(isPlainObject);
    await rawPut(browser, profile, 'facts', [{ ...raw, id: '1b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c98' }]);
    assert.equal((await session.makeCopy(TODAY)).leftOut, 1);
    await plant(browser, profile, 'facts', [{ ...fact, id: '1b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c99', v: FORMAT_LEDGER.kinds.session.current + 1 }]);
    await assert.rejects(session.makeCopy(TODAY), (error: unknown) => error instanceof StorageRefused && error.reason === 'held');
  });
});

describe('bringing back where the data is gone or will not open', () => {
  it('puts the copy in the place of a person whose key is lost, and they are not asked about again', async () => {
    const { opened, session } = await using();
    const { browser, storage, profile } = opened;
    const made = await session.makeCopy(TODAY);
    await rawPut(browser, profile, 'meta', [{ key: 'key', v: 1 }]);
    const stopped = await startUp(storage);
    assert.ok(stopped.status === 'stopped' && stopped.reason === 'no-key' && stopped.over !== null);
    const { way } = wayOn(browser, storage, stopped.over.device, stopped.over.lost);
    const copy: LockedCopy = await way.read(made.text).then((reading) => {
      assert.ok(reading.status === 'read');
      return reading.value;
    });
    const saved = await way.open(copy, made.code);
    assert.ok(saved?.status === 'read');
    await way.putBack(saved.value);
    const start = await startUp(storage);
    assert.ok(start.status === 'ready' && start.settings !== null);
    assert.equal(start.profile.name, 'Maa');
    assert.deepEqual(await way.kept(), [], 'what will not open is kept, but not offered');
    assert.deepEqual((await start.device.state()).kept.map(({ profile: id }) => id), [profile]);
  });
});
