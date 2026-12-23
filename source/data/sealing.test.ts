/**
 * Encryption at rest (SECURITY §3, §7): what is stored can be opened only with the person's key, only where and as
 * it was put, and by any program that has that key; and anything else is refused, held and never written over.
 */

import assert from 'node:assert/strict';
import { createDecipheriv, createHmac, KeyObject } from 'node:crypto';
import { describe, it } from 'node:test';
import { IDBDatabase as FakeIDBDatabase } from 'fake-indexeddb';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { isPlainObject } from '../domain/codec.ts';
import type { Envelope } from '../domain/envelope.ts';
import { EXERCISE_SESSION } from '../domain/exercise-session.ts';
import type { KindDeclaration } from '../domain/kinds.ts';
import { KINDS } from '../domain/kinds-table.ts';
import { MEASUREMENT } from '../domain/measurement.ts';
import { makeProfileId } from '../domain/profile-id.ts';
import { isStudyCode, STUDY_SETUP, type StudyCode } from '../domain/study-setup.ts';
import { StorageRefused, type PersonStore } from '../domain/store.ts';
import { dayText, instantText, type IsoDay } from '../domain/time.ts';
import { storedBytes } from '../../tools/budgets.ts';
import { NOTE, TALLY } from '../../tests/fixtures/kinds.ts';
import { asText } from '../../tests/browser/as-text.ts';
import { FakeBrowser } from '../../tests/browser/fake-browser.ts';
import { commit } from './commit.ts';
import { personDatabaseName } from './person-database.ts';
import { SETTINGS, keyMarkerOf, plant, rawAll, rawOpen, rawPut, snapshot, watchedSubtle, withPerson, type Opened } from '../../tests/browser/setup.ts';

type Raw = Readonly<Record<string, unknown>>;

const DAY = dayText(Temporal.PlainDate.from('2026-12-07'));
const NEXT_DAY = dayText(Temporal.PlainDate.from('2026-12-08'));
const OCC = 'sit-to-stand:2026-12-07:morning';

function studyCode(text: string): StudyCode {
  assert.ok(isStudyCode(text), text);
  return text;
}

/** Whether these are bytes with a plain buffer, as everything stored is. */
function isWhole(value: Uint8Array): value is Uint8Array<ArrayBuffer> {
  return value.buffer instanceof ArrayBuffer;
}

function bytesOf(raw: Raw, field: string): Uint8Array<ArrayBuffer> {
  const value = raw[field];
  assert.ok(value instanceof Uint8Array && isWhole(value), field);
  return value;
}

async function stored(opened: Opened, store: string, id: string): Promise<Raw> {
  const found = (await rawAll(opened.browser, opened.profile, store)).filter(isPlainObject).find((raw) => raw['id'] === id);
  assert.ok(found !== undefined, id);
  return found;
}

/** The code of a fact's field, as text. */
async function codeOf(opened: Opened, id: string, field: string): Promise<string> {
  return asText(bytesOf(await stored(opened, 'facts', id), field));
}

async function addTally(person: PersonStore, count: number, day: IsoDay = DAY, occ: string | null = OCC): Promise<string> {
  const written = await person.write({
    name: 'add',
    run: async (tx) => Promise.resolve(tx.create(TALLY, { count, day, at: tx.now, ...(occ === null ? {} : { occ }) })),
  });
  return written.result.id;
}

async function addNote(person: PersonStore, text: string): Promise<string> {
  return (await person.write({ name: 'add', run: async (tx) => Promise.resolve(tx.create(NOTE, { text })) })).result.id;
}

function isRequest(value: unknown): value is IDBOpenDBRequest {
  return typeof value === 'object' && value !== null && 'transaction' in value && 'addEventListener' in value;
}

function isTransaction(value: unknown): value is IDBTransaction {
  return typeof value === 'object' && value !== null && 'objectStore' in value;
}

const held = (error: unknown): boolean => error instanceof StorageRefused && error.reason === 'held';

describe('what is stored', () => {
  it('is opened by another program from the written format alone, given the key', async () => {
    const browser = new FakeBrowser();
    // The one difference from the app: keys that can be taken out.
    const subtle = watchedSubtle((method, [algorithm, , usages]) => (method === 'generateKey' ? [algorithm, true, usages] : undefined));
    const opened = await withPerson(undefined, browser, { ...browser.tab(), subtle });
    const id = await addTally(opened.person, 7);
    const raw = await stored(opened, 'facts', id);
    const marker = await keyMarkerOf(opened);
    const secret = (field: string): KeyObject => {
      const key = marker[field];
      assert.ok(key instanceof CryptoKey);
      return KeyObject.from(key);
    };

    const code = (text: string): Buffer => createHmac('sha256', secret('coding')).update(text, 'utf8').digest().subarray(0, 12);
    const kind = code('["kind","test-tally"]');
    const day = code(`["day","test-tally","${DAY}"]`);
    const occ = code(`["occ","test-tally","${OCC}"]`);
    assert.deepEqual([kind, day, occ].map((bytes) => bytes.toString('hex')), ['kind', 'day', 'occ'].map((field) => Buffer.from(bytesOf(raw, field)).toString('hex')));

    const sealed = Buffer.from(bytesOf(raw, 'sealed'));
    assert.equal(sealed.length, 256);
    const decipher = createDecipheriv('aes-256-gcm', secret('sealing'), sealed.subarray(0, 12));
    decipher.setAAD(Buffer.from(`["facts","${id}",1,"${kind.toString('hex')}","${day.toString('hex')}","${occ.toString('hex')}"]`, 'utf8'));
    decipher.setAuthTag(sealed.subarray(-16));
    const text = Buffer.concat([decipher.update(sealed.subarray(12, -16)), decipher.final()]).toString('utf8');
    assert.match(text, /^\{"at":.*\} *$/u, 'JSON, padded with spaces');
    assert.deepEqual(JSON.parse(text), {
      at: instantText(browser.clock.now),
      count: 7,
      day: DAY,
      kind: 'test-tally',
      occ: OCC,
      rev: { [opened.device.device]: 2 },
    });
  });

  it('is only the id, the format number, codes and sealed bytes', async () => {
    const opened = await withPerson();
    const fact = await addTally(opened.person, 7);
    const without = await addTally(opened.person, 7, DAY, null);
    const note = await addNote(opened.person, 'Rest day');
    assert.deepEqual(Object.keys(await stored(opened, 'facts', fact)).sort(), ['day', 'id', 'kind', 'occ', 'sealed', 'v']);
    assert.deepEqual(Object.keys(await stored(opened, 'facts', without)).sort(), ['day', 'id', 'kind', 'sealed', 'v']);
    assert.deepEqual(Object.keys(await stored(opened, 'records', note)).sort(), ['id', 'kind', 'sealed', 'v']);
    assert.deepEqual(Object.keys(await stored(opened, 'settings', 'theme')).sort(), ['id', 'sealed', 'v']);
  });

  it('takes the room the budget counts for it', async () => {
    const opened = await withPerson();
    const id = await addTally(opened.person, 7);
    const raw = await stored(opened, 'facts', id);
    const [entry] = (await opened.person.read((tx) => tx.list(TALLY))).entries;
    const inBytes = Object.entries(raw).filter(([, value]) => value instanceof Uint8Array);
    const readable = Object.entries(raw).filter(([, value]) => !(value instanceof Uint8Array));
    const names = JSON.stringify(Object.fromEntries([...readable, ...inBytes.map(([name]) => [name, 0])])).length - inBytes.length;
    const bytes = inBytes.reduce((sum, [name]) => sum + bytesOf(raw, name).buffer.byteLength * (name === 'sealed' ? 1 : 2), 0);
    assert.equal(storedBytes(TALLY, { ...entry }), names + bytes);
  });

  it('is never anything else: one entry that is not sealed as it should be, and nothing of the write is stored', async () => {
    const opened = await withPerson();
    const { browser, profile, device } = opened;
    const before = await snapshot(browser, profile);
    const { id: keyId } = await keyMarkerOf(opened);
    const database = await rawOpen(browser, personDatabaseName(profile));
    const changed = { store: 'records', kind: 'test-note', id: 'x' } as const;
    const marker = { key: 'counter', v: 1, device: device.device, value: 2 } as const;
    const plain = { id: 'x', v: 1, kind: new Uint8Array(12), sealed: new TextEncoder().encode('{"pain":2}') };
    await assert.rejects(commit(database, String(keyId), [{ changed, isNew: true, sealed: plain }], marker, []), /is not a sealed content/u);
    database.close();
    assert.equal(await snapshot(browser, profile), before);
  });

  it('is of one length for every answer to a question, however short or long', async () => {
    const opened = await withPerson(KINDS);
    const at = instantText(opened.browser.clock.now);
    const lengthsOf = async <E extends Envelope, C>(kind: KindDeclaration<E, C>, contents: readonly C[]): Promise<number[]> => {
      const { result } = await opened.person.write({ name: 'add', run: async (tx) => Promise.resolve(contents.map((content) => tx.create(kind, content).id)) });
      const raws = new Map((await rawAll(opened.browser, opened.profile, kind.store)).filter(isPlainObject).map((raw) => [raw['id'], raw]));
      return result.map((id) => bytesOf(raws.get(id) ?? {}, 'sealed').length);
    };
    const { libraryIdMaxChars: ID, occurrenceKeyMaxChars: OCCURRENCE } = PRODUCTION_LIMITS;
    // Whatever the length of what is around the answer, so that a step's edge falls at every place in it.
    const sessions = Array.from({ length: OCCURRENCE }, (_unused, index) => index + 1).map((length) => ({
      at, day: DAY, occ: 'o'.repeat(length), plan: { id: 'p'.repeat(ID), version: 1 }, exercise: { id: 'x'.repeat(ID), version: 1 },
    }));
    const short = await lengthsOf(EXERCISE_SESSION, sessions.map((session) => ({ ...session, state: 'done' })));
    const long = await lengthsOf(EXERCISE_SESSION, sessions.map((session) => ({ ...session, state: 'not-today', did: { sets: 12, each: 90_000 }, supervised: true, pain: 2 })));
    assert.deepEqual(short, long);
    const measured = await lengthsOf(MEASUREMENT, [
      { at, day: DAY, measure: 'pain', value: 0, how: 'entered' },
      { at, day: DAY, measure: 'm'.repeat(ID), value: 123_456.789, site: 's'.repeat(ID), how: 'questionnaire' },
    ]);
    assert.equal(new Set(measured).size, 1);
    const setUp = await lengthsOf(STUDY_SETUP, [
      { code: studyCode('P7'), logs: [] },
      { code: studyCode('TKR-26-0001'), operationDay: DAY, logs: ['weekly-steps', 'l'.repeat(ID)] },
    ]);
    assert.equal(new Set(setUp).size, 1);
    // A name is sealed as its person is made, not by the write path.
    const names = ['A', 'श्री'.repeat(PRODUCTION_LIMITS.profileNameMaxChars)].map(async (name) => {
      const profile = makeProfileId(opened.browser.tab().randomHex(16));
      await opened.storage.createPerson(profile, opened.device.device, { name, settings: SETTINGS, at });
      const [record] = (await rawAll(opened.browser, profile, 'records')).filter(isPlainObject);
      assert.ok(record !== undefined);
      return bytesOf(record, 'sealed').length;
    });
    assert.equal(new Set(await Promise.all(names)).size, 1);
  });

  it('has a fresh nonce for every write, also when the same content is written again', async () => {
    const opened = await withPerson();
    const id = await addNote(opened.person, 'the same');
    const seen = new Set<string>();
    const places = Array.from({ length: 12 }, () => new Set<number>());
    const contents = new Set<string>();
    for (let round = 0; round < 25; round += 1) {
      const sealed = Buffer.from(bytesOf(await stored(opened, 'records', id), 'sealed'));
      seen.add(sealed.subarray(0, 12).toString('hex'));
      for (const [place, values] of places.entries()) values.add(sealed[place] ?? 0);
      contents.add(sealed.subarray(12, 28).toString('hex'));
      await opened.person.write({
        name: 'again',
        run: async (tx) => {
          const note = await tx.get(NOTE, id);
          assert.ok(note !== null);
          await tx.replace(NOTE, note, { text: note.text });
        },
      });
    }
    for (const store of ['records', 'settings']) {
      for (const raw of await rawAll(opened.browser, opened.profile, store)) if (isPlainObject(raw) && raw['id'] !== id) seen.add(Buffer.from(bytesOf(raw, 'sealed')).subarray(0, 12).toString('hex'));
    }
    assert.equal(seen.size, 25 + 1 + 5, 'the note each time, the name and every setting');
    assert.equal(contents.size, 25);
    assert.ok(places.every((values) => values.size > 12), 'every byte of it is random');
  });

  it('codes the same thing the same, and shows nothing else that two entries, two kinds or two people share', async () => {
    const one = await withPerson();
    const two = await withPerson();
    const [a, b, c] = [await addTally(one.person, 1), await addTally(one.person, 2, DAY, 'other'), await addTally(one.person, 3, NEXT_DAY)];
    const theirs = await addTally(two.person, 1);
    assert.equal(await codeOf(one, a, 'day'), await codeOf(one, b, 'day'));
    assert.equal(await codeOf(one, a, 'kind'), await codeOf(one, c, 'kind'));
    assert.equal(await codeOf(one, a, 'occ'), await codeOf(one, c, 'occ'));
    assert.notEqual(await codeOf(one, a, 'day'), await codeOf(one, c, 'day'));
    assert.notEqual(await codeOf(one, a, 'occ'), await codeOf(one, b, 'occ'));
    for (const field of ['kind', 'day', 'occ']) assert.notEqual(await codeOf(one, a, field), await codeOf(two, theirs, field), field);
    // Another kind of fact on the same day.
    await plant(one.browser, one.profile, 'facts', [{ ...(await one.person.read((tx) => tx.list(TALLY))).entries[0], id: 'x', kind: 'test-other', v: 1, at: instantText(one.browser.clock.now), rev: {} }]);
    assert.notEqual(await codeOf(one, 'x', 'day'), await codeOf(one, a, 'day'));
  });
});

/** The same bytes but for one bit. */
function flip(bytes: Uint8Array<ArrayBuffer>, at: number): Uint8Array<ArrayBuffer> {
  return bytes.map((byte, index) => (index === at ? byte ^ 1 : byte));
}

describe('an entry changed outside the app', () => {
  it('is refused and held, whatever was changed, moved, cut or put in its place, and nothing is written over it', async () => {
    const opened = await withPerson();
    const { browser, profile, person } = opened;
    const other = await withPerson();
    const [mine, neighbour, elsewhere] = [await addTally(person, 1), await addTally(person, 2), await addTally(person, 3, NEXT_DAY, 'other')];
    const theirs = await addTally(other.person, 1);
    const raw = await stored(opened, 'facts', mine);
    const near = await stored(opened, 'facts', neighbour);
    const far = await stored(opened, 'facts', elsewhere);
    const note = await stored(opened, 'records', await addNote(person, 'a note'));
    const plain = await person.read((tx) => tx.get(TALLY, mine));
    assert.ok(plain !== null);
    const sealed = bytesOf(raw, 'sealed');
    const { occ: _occ, ...noOcc } = raw;

    const attacks: Readonly<Record<string, Raw>> = {
      'its day': { ...raw, day: far['day'] },
      'its occurrence': { ...raw, occ: far['occ'] },
      'its occurrence taken away': noOcc,
      'its kind': { ...raw, kind: bytesOf(note, 'kind') },
      'its codes exchanged': { ...raw, day: raw['occ'], occ: raw['day'] },
      'its format number, to a later one': { ...raw, v: 2 },
      'its format number, to none': { ...raw, v: 0 },
      "a neighbour's content": { ...raw, sealed: near['sealed'] },
      'a content of another kind': { ...raw, sealed: note['sealed'] },
      "another person's entry": { ...(await stored(other, 'facts', theirs)), id: mine },
      'one bit of its nonce': { ...raw, sealed: flip(sealed, 0) },
      'one bit of its content': { ...raw, sealed: flip(sealed, 40) },
      'one bit of its tag': { ...raw, sealed: flip(sealed, sealed.length - 1) },
      'cut to nothing': { ...raw, sealed: new Uint8Array(0) },
      'cut by a byte': { ...raw, sealed: sealed.slice(0, -1) },
      'made longer by a byte': { ...raw, sealed: new Uint8Array([...sealed, 0]) },
      'made longer by a step': { ...raw, sealed: new Uint8Array([...sealed, ...sealed]) },
      'a field added': { ...raw, note: 'readable' },
      'an entry that is not encrypted': { ...plain },
      'one that is not encrypted, under the right codes': { ...plain, kind: raw['kind'], day: raw['day'], occ: raw['occ'] },
      'one that is not encrypted, called sealed': { ...raw, sealed: { ...plain } },
    };
    for (const [what, changed] of Object.entries(attacks)) {
      await rawPut(browser, profile, 'facts', [changed]);
      const before = await snapshot(browser, profile);

      await assert.rejects(person.read((tx) => tx.get(TALLY, mine)), held, what);
      await assert.rejects(person.write({ name: 'over it', run: async (tx) => tx.replace(TALLY, plain, { count: 9, day: DAY, at: tx.now }) }), held, what);
      await assert.rejects(person.write({ name: 'away', run: async (tx) => tx.remove(TALLY, plain) }), held, what);
      const listed = await person.read((tx) => tx.list(TALLY));
      assert.deepEqual(listed.entries.map(({ id }) => id).sort(), [neighbour, elsewhere].sort(), what);
      const census = await person.census();
      assert.deepEqual([census.counts['test-tally'], census.held.map(({ id }) => id)], [2, [mine]], what);
      if (changed['v'] === 2) assert.equal(census.held[0]?.why, 'newer-format', 'held for what it says it is, without being opened');
      // Under its kind's code it is counted as held. Under another code it cannot be found as a tally at all, as if it
      // had been removed, which SECURITY says is not detected; the census has it all the same.
      const underItsCode = changed['kind'] instanceof Uint8Array && Buffer.from(changed['kind']).equals(bytesOf(raw, 'kind'));
      assert.equal(listed.held, underItsCode ? 1 : 0, what);
      assert.equal(await snapshot(browser, profile), before, `${what}: nothing was written over it`);
    }
    await rawPut(browser, profile, 'facts', [raw]);
    assert.deepEqual(await person.read((tx) => tx.get(TALLY, mine)), plain, 'put back as it was, it opens');
  });

  it('is refused under another id, and a setting under another key', async () => {
    const opened = await withPerson();
    const { browser, profile, person } = opened;
    const raw = await stored(opened, 'facts', await addTally(person, 1));
    const copy = '00000000-0000-4000-8000-0000000000aa';
    await rawPut(browser, profile, 'facts', [{ ...raw, id: copy }]);
    await assert.rejects(person.read((tx) => tx.get(TALLY, copy)), held);
    assert.equal((await person.read((tx) => tx.list(TALLY, { day: DAY }))).held, 1);

    await rawPut(browser, profile, 'settings', [{ ...(await stored(opened, 'settings', 'lang')), id: 'theme' }]);
    const { entries, held: heldKeys } = await person.read((tx) => tx.settings());
    assert.deepEqual([heldKeys, entries.length], [['theme'], 4]);
    // A record put among the facts.
    const { day, occ } = raw;
    const note = await stored(opened, 'records', await addNote(person, 'a note'));
    await rawPut(browser, profile, 'facts', [{ ...note, day, occ }]);
    assert.ok((await person.census()).held.some(({ id }) => id === note['id']));
  });
});

describe('encryption and the database', () => {
  it('are never both under way: nothing is encrypted, decrypted or made while a transaction that writes is open', async () => {
    // Safari ends a transaction that waits for anything else; neither Chromium nor this stand-in need show it, so it is watched here.
    let open = 0;
    let most = 0;
    const calls: string[] = [];
    const watch = (transaction: IDBTransaction): void => {
      open += 1;
      most = Math.max(most, open);
      for (const end of ['complete', 'abort']) {
        transaction.addEventListener(end, () => {
          open -= 1;
        });
      }
    };
    const original: unknown = Reflect.get(FakeIDBDatabase.prototype, 'transaction');
    assert.ok(typeof original === 'function');
    Reflect.set(FakeIDBDatabase.prototype, 'transaction', function patched(this: unknown, ...args: unknown[]): unknown {
      const transaction: unknown = Reflect.apply(original, this, args);
      if (args[1] === 'readwrite') {
        assert.ok(isTransaction(transaction));
        watch(transaction);
      }
      return transaction;
    });
    const browser = new FakeBrowser();
    const tab = browser.tab();
    const subtle = watchedSubtle((method) => {
      calls.push(method);
      assert.equal(open, 0, `${method} while a transaction that writes is open`);
      return undefined;
    });
    const indexedDB = new Proxy(tab.indexedDB, {
      get: (factory, name) => {
        const real: unknown = Reflect.get(factory, name);
        if (typeof real !== 'function') return real;
        return (...args: readonly unknown[]): unknown => {
          const request: unknown = Reflect.apply(real, factory, [...args]);
          if (name === 'open' && isRequest(request)) {
            request.addEventListener('upgradeneeded', () => {
              if (request.transaction !== null) watch(request.transaction);
            });
          }
          return request;
        };
      },
    });
    try {
      const { person } = await withPerson(undefined, browser, { ...tab, subtle, indexedDB });
      const id = await addNote(person, 'one');
      await Promise.all([addTally(person, 1), addTally(person, 2), person.read((tx) => tx.settings()), person.census()]);
      const edited = await person.write({
        name: 'edit',
        run: async (tx) => {
          const note = await tx.get(NOTE, id);
          assert.ok(note !== null);
          await tx.replace(NOTE, note, { text: 'two' });
          await tx.setSetting('theme', 'dark', await tx.setting('theme'));
        },
      });
      await person.write({ name: 'undo', run: async (tx) => tx.revert(edited.changes) });
    } finally {
      Reflect.set(FakeIDBDatabase.prototype, 'transaction', original);
    }
    assert.equal(most, 1, 'the transactions were watched');
    for (const method of ['generateKey', 'encrypt', 'decrypt', 'sign']) assert.ok(calls.includes(method), method);
  });
});
