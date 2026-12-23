/**
 * The one write path (DATA §2), over an in-memory IndexedDB that follows the browser's rules. Each test
 * is named for the rule it keeps (BUILD §3).
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { IDBDatabase as FakeIDBDatabase } from 'fake-indexeddb';
import { LOCAL_STORAGE_KEYS, LOCKS } from '../../contracts/canonical-identities.ts';
import { decodeStorageHealth } from '../domain/storage-health.ts';
import { StorageRefused, type Command, type PersonStore, type WriteTx } from '../domain/store.ts';
import type { ChangeNotice } from '../domain/change-notice.ts';
import { dayText, instantText } from '../domain/time.ts';
import { createStorage } from './storage.ts';
import { IdbPersonStore } from './person-store.ts';
import { forge } from '../../tests/fixtures/forge.ts';
import { NOTE, TALLY, TEST_KINDS } from '../../tests/fixtures/kinds.ts';
import { FakeBrowser, settle } from '../../tests/browser/fake-browser.ts';
import { keyMarkerOf, openDevice, plant, rawAll, rawPut, snapshot, snapshotAll, withPerson, type Opened } from '../../tests/browser/setup.ts';

const DAY = dayText(Temporal.PlainDate.from('2026-12-07'));

function command<R>(name: string, run: (tx: WriteTx) => Promise<R>): Command<R> {
  return { name, run };
}

function refused(reason: StorageRefused['reason']): (error: unknown) => boolean {
  return (error) => error instanceof StorageRefused && error.reason === reason;
}

/** Waits, turn by turn, until the condition holds; fails if it never does. */
async function until(condition: () => Promise<boolean>, turns = 200): Promise<void> {
  for (let turn = 0; turn < turns; turn += 1) {
    if (await condition()) return;
    await new Promise((resolve) => {
      setImmediate(resolve);
    });
  }
  assert.fail('The condition never held.');
}

function healthCounter(raw: string | null, profile: string): number | null {
  const reading = decodeStorageHealth(raw);
  if (reading.status !== 'read') return null;
  return Object.entries(reading.value.profiles).find(([id]) => id === profile)?.[1].counter ?? null;
}

describe('the one write path', () => {
  it("commits a command's writes together, each stamped with the batch's counter", async () => {
    const { browser, person } = await withPerson();
    const at = instantText(browser.clock.now.subtract({ hours: 2 }));
    const written = await person.write(
      command('add two', async (tx) => {
        const note = tx.create(NOTE, { text: 'Rest day' });
        const tally = tx.create(TALLY, { count: 3, at, day: DAY });
        return Promise.resolve([note.id, tally.id] as const);
      }),
    );
    assert.equal(written.counter, 2, 'creating the database was batch 1');
    assert.equal(written.changes.length, 2);
    assert.equal(await person.counter(), 2);
    const notes = await person.read((tx) => tx.list(NOTE));
    const tallies = await person.read((tx) => tx.list(TALLY, { day: DAY }));
    const [note] = notes.entries;
    const [tally] = tallies.entries;
    assert.ok(note !== undefined && tally !== undefined && notes.entries.length === 1);
    assert.equal(note.text, 'Rest day');
    assert.equal(note.at, instantText(browser.clock.now), "a record's moment is when it changed");
    assert.equal(tally.at, at, "a fact's moment is when it happened");
    assert.deepEqual(Object.values(note.rev), [2]);
    assert.equal(note.id, written.result[0]);
  });

  it('leaves nothing written when the command throws part-way', async () => {
    const { browser, person, profile } = await withPerson();
    const before = await snapshot(browser, profile);
    await assert.rejects(
      person.write(
        command('fails', async (tx) => {
          tx.create(NOTE, { text: 'first' });
          await tx.list(NOTE);
          tx.create(NOTE, { text: 'second' });
          throw new Error('part-way');
        }),
      ),
      /part-way/u,
    );
    assert.equal(await snapshot(browser, profile), before);
    assert.equal(await person.counter(), 1, 'the counter is not raised');
    assert.equal(healthCounter(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth), profile), 1);
  });

  it("leaves nothing written when a value fails its kind's codec part-way", async () => {
    const { browser, person, profile } = await withPerson();
    const before = await snapshot(browser, profile);
    await assert.rejects(
      person.write(
        command('bad count', async (tx) => {
          tx.create(NOTE, { text: 'fine' });
          tx.create(TALLY, { count: -1, at: tx.now, day: DAY });
          await Promise.resolve();
        }),
      ),
      (error: unknown) => refused('invalid')(error) && error instanceof Error && /test-tally\.count/u.test(error.message),
    );
    assert.equal(await snapshot(browser, profile), before);
  });

  it('names the field at fault, and never repeats the value', async () => {
    const { person } = await withPerson();
    const secret = 'x'.repeat(201);
    await assert.rejects(
      person.write(command('long', async (tx) => Promise.resolve(tx.create(NOTE, { text: secret })))),
      (error: unknown) => error instanceof StorageRefused && error.message.includes('test-note.text') && !error.message.includes(secret),
    );
  });

  it('is whole when the command waits on something else: nothing is written until it finishes, then all of it', async () => {
    const { browser, person, profile } = await withPerson();
    const before = await snapshot(browser, profile);
    const written = await person.write(
      command('waits', async (tx) => {
        tx.create(NOTE, { text: 'before the wait' });
        await settle();
        assert.equal(await snapshot(browser, profile), before);
        tx.create(NOTE, { text: 'after the wait' });
      }),
    );
    assert.equal(written.counter, 2);
    const listed = await person.read((tx) => tx.list(NOTE));
    assert.deepEqual(listed.entries.map((entry) => entry.text).sort(), ['after the wait', 'before the wait']);
  });

  it("lets an observer join the transaction: its write commits with the command's, and its failure undoes both", async () => {
    const { browser, person, profile } = await withPerson();
    assert.ok(person instanceof IdbPersonStore);
    const seen: unknown[] = [];
    const stop = person.observe((transaction, changed) => {
      seen.push(changed);
      transaction.objectStore('meta').put({ key: 'observed', id: changed.id });
    });
    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'seen' }))));
    assert.deepEqual(seen, [{ store: 'records', kind: 'test-note', id: note.id }], 'which entry it is, and nothing of what is in it');
    const meta = await rawAll(browser, profile, 'meta');
    assert.ok(meta.some((entry) => typeof entry === 'object' && entry !== null && Reflect.get(entry, 'key') === 'observed'));
    stop();

    const before = await snapshot(browser, profile);
    person.observe(() => {
      throw new Error('observer failed');
    });
    await assert.rejects(person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'lost' })))), /observer failed/u);
    assert.equal(await snapshot(browser, profile), before);
  });

  it('is not saved, and is not said to be, if the browser gives up as it commits: a full disk', async () => {
    const { browser, person, profile } = await withPerson();
    assert.ok(person instanceof IdbPersonStore);
    const before = await snapshotAll(browser);
    // By the time this is answered every write has been asked for, and the command waits only for the commit.
    const stop = person.observe((transaction) => {
      transaction.objectStore('meta').get('counter').addEventListener('success', () => {
        transaction.abort();
      });
    });
    await assert.rejects(person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'lost' })))));
    assert.equal(await snapshotAll(browser), before, 'nothing in the databases, and nothing in the safety marker');
    stop();
    assert.equal((await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'kept' }))))).counter, 2);
    assert.ok((await rawAll(browser, profile, 'records')).length > 1);
  });

  it('never overwrites newer work: a write from a stale reading is refused', async () => {
    const { person } = await withPerson();
    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one' }))));
    await person.write(command('edit', async (tx) => tx.replace(NOTE, note, { text: 'two' })));
    await assert.rejects(person.write(command('stale edit', async (tx) => tx.replace(NOTE, note, { text: 'three' }))), refused('stale'));
    await assert.rejects(person.write(command('stale remove', async (tx) => tx.remove(NOTE, note))), refused('stale'));
    const after = await person.read((tx) => tx.get(NOTE, note.id));
    assert.equal(after?.text, 'two');
  });

  it('refuses a replayed command rather than applying it twice', async () => {
    const { person } = await withPerson();
    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one' }))));
    const edit = command('edit', async (tx) => tx.replace(NOTE, note, { text: 'edited' }));
    await person.write(edit);
    await assert.rejects(person.write(edit), refused('stale'));
  });

  it('makes all its writes in one transaction, and asks for strict durability', async () => {
    const { person } = await withPerson();
    const asked: { mode: unknown; options: unknown }[] = [];
    const original: unknown = Reflect.get(FakeIDBDatabase.prototype, 'transaction');
    assert.ok(typeof original === 'function');
    Reflect.set(FakeIDBDatabase.prototype, 'transaction', function patched(this: unknown, ...args: unknown[]): unknown {
      asked.push({ mode: args[1], options: args[2] });
      const transaction: unknown = Reflect.apply(original, this, args);
      return transaction;
    });
    try {
      await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'durable' }))));
    } finally {
      Reflect.set(FakeIDBDatabase.prototype, 'transaction', original);
    }
    assert.deepEqual(asked.filter(({ mode }) => mode !== 'readonly'), [{ mode: 'readwrite', options: { durability: 'strict' } }]);
  });

  it('raises the counter only for a batch that changed something', async () => {
    const { person } = await withPerson();
    const written = await person.write(command('nothing', async (tx) => tx.setSetting('lang', 'hi', await tx.setting('lang'))));
    assert.deepEqual(written.changes, []);
    assert.equal(written.counter, null);
    assert.equal(await person.counter(), 1);
  });

  it('sees its own writes while it runs: in a listing, and by id', async () => {
    const { person } = await withPerson();
    const { result } = await person.write(
      command('add then look', async (tx) => {
        const created = tx.create(TALLY, { count: 1, at: tx.now, day: DAY, occ: 'item:2026-12-07:breakfast' });
        const listed = await tx.list(TALLY, { day: DAY });
        const found = await tx.get(TALLY, created.id);
        await tx.remove(TALLY, created);
        const afterRemove = await tx.list(TALLY);
        return { listed: listed.entries.length, found: found?.count, afterRemove: afterRemove.entries.length };
      }),
    );
    assert.deepEqual(result, { listed: 1, found: 1, afterRemove: 0 });
  });
});

describe('settings through the write path', () => {
  it('refuses a stale setting, a wrong value, and writes nothing for the same value', async () => {
    const { person } = await withPerson();
    const seen = await person.read((tx) => tx.setting('theme'));
    assert.equal(seen?.value, 'auto');
    await person.write(command('dark', async (tx) => tx.setSetting('theme', 'dark', seen)));
    await assert.rejects(person.write(command('stale', async (tx) => tx.setSetting('theme', 'light', seen))), refused('stale'));
    await assert.rejects(
      person.write(command('wrong', async (tx) => tx.setSetting('theme', forge('sepia', 'dark' as const), await tx.setting('theme')))),
      refused('invalid'),
    );
    assert.equal((await person.read((tx) => tx.setting('theme')))?.value, 'dark');
  });
});

describe('data this version cannot read', () => {
  it('is held: kept out of reads, refused for writes, and left exactly as it was', async () => {
    const { browser, person, profile, device } = await withPerson();
    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'mine' }))));
    const newer = { ...note, id: '00000000-0000-4000-8000-0000000000aa', v: 2, text: 'from a newer version', added: [1, 2] };
    const unknownKind = { ...note, id: '00000000-0000-4000-8000-0000000000bb', kind: 'test-future' };
    const damaged = { ...note, id: '00000000-0000-4000-8000-0000000000cc', text: 7 };
    await plant(browser, profile, 'records', [newer, unknownKind, damaged]);
    const newerSetting = { id: 'theme', kind: 'setting', v: 2, at: note.at, rev: note.rev, value: { mode: 'sepia' } };
    await plant(browser, profile, 'settings', [newerSetting]);
    const before = await snapshot(browser, profile);

    const listing = await person.read((tx) => tx.list(NOTE));
    assert.deepEqual(listing.entries.map((entry) => entry.id), [note.id]);
    assert.equal(listing.held, 2, 'the newer and the damaged note are held; the unknown kind is not a note');
    await assert.rejects(person.read((tx) => tx.get(NOTE, newer.id)), refused('held'));
    const settings = await person.read((tx) => tx.settings());
    assert.deepEqual(settings.held, ['theme']);

    const heldNote = { ...note, id: newer.id };
    await assert.rejects(person.write(command('edit held', async (tx) => tx.replace(NOTE, heldNote, { text: 'over it' }))), refused('held'));
    await assert.rejects(person.write(command('remove held', async (tx) => tx.remove(NOTE, heldNote))), refused('held'));
    await assert.rejects(person.write(command('set held', async (tx) => tx.setSetting('theme', 'dark', null))), refused('held'));
    assert.equal(await snapshot(browser, profile), before, 'nothing held was changed');

    const census = await person.census();
    assert.deepEqual(census.counts, { profile: 1, setting: 4, 'test-note': 1 });
    assert.deepEqual(census.held.map((held) => `${held.kind ?? '?'}:${held.why}`).sort(), [
      '?:unknown-kind',
      'setting:newer-format',
      'test-note:newer-format',
      'test-note:unreadable',
    ]);
    assert.ok(!JSON.stringify(census).includes('from a newer version'), 'the census holds no content');
    device.close();
  });
});

describe('reverting', () => {
  it('reverses a create, a replace and a remove, and leaves no trace of the content', async () => {
    const { person } = await withPerson();
    const added = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one', pinned: true }))));
    await person.write(command('undo add', async (tx) => tx.revert(added.changes)));
    assert.equal((await person.read((tx) => tx.list(NOTE))).entries.length, 0);

    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'kept' }))));
    const edited = await person.write(command('edit', async (tx) => tx.replace(NOTE, note, { text: 'changed' })));
    await person.write(command('undo edit', async (tx) => tx.revert(edited.changes)));
    const restored = await person.read((tx) => tx.get(NOTE, note.id));
    assert.deepEqual({ text: restored?.text, pinned: restored?.pinned }, { text: 'kept', pinned: undefined });

    const current = await person.read((tx) => tx.get(NOTE, note.id));
    assert.ok(current !== null);
    const removed = await person.write(command('remove', async (tx) => tx.remove(NOTE, current)));
    await person.write(command('undo remove', async (tx) => tx.revert(removed.changes)));
    assert.equal((await person.read((tx) => tx.get(NOTE, note.id)))?.text, 'kept', 'the same id comes back');
  });

  it('refuses to revert over a change made since, and changes nothing', async () => {
    const { browser, person, profile } = await withPerson();
    const { result: note } = await person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'one' }))));
    const edited = await person.write(command('edit', async (tx) => tx.replace(NOTE, note, { text: 'two' })));
    const now = await person.read((tx) => tx.get(NOTE, note.id));
    assert.ok(now !== null);
    await person.write(command('edit again', async (tx) => tx.replace(NOTE, now, { text: 'three' })));
    const before = await snapshot(browser, profile);
    await assert.rejects(person.write(command('undo', async (tx) => tx.revert(edited.changes))), refused('stale'));
    assert.equal(await snapshot(browser, profile), before);
  });
});

/** Two tabs of a browser without Web Locks, on one person's database: nothing makes them take turns. */
async function twoLooseTabs(): Promise<{ readonly opened: Opened; readonly other: PersonStore }> {
  const opened = await withPerson(undefined, new FakeBrowser({ withoutWebLocks: true }));
  const opening = await createStorage(opened.browser.tab(), TEST_KINDS).openPerson(opened.profile, opened.device.device);
  assert.ok(opening.status === 'open');
  return { opened, other: opening.store };
}

const add = (text: string): Command<string> => command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text }).id));

describe('a database that moves on while a command runs', () => {
  it('has the command run once more from the start, on what is there now, and its first run leaves nothing', async () => {
    const { opened, other } = await twoLooseTabs();
    const { person } = opened;
    const seen: number[] = [];
    const written = await person.write(
      command('count, then add', async (tx) => {
        const { entries } = await tx.list(NOTE);
        seen.push(entries.length);
        if (seen.length === 1) await other.write(add('from the other tab'));
        tx.create(NOTE, { text: `note number ${String(entries.length + 1)}` });
      }),
    );
    assert.deepEqual(seen, [0, 1]);
    assert.equal(written.counter, 3);
    const notes = (await person.read((tx) => tx.list(NOTE))).entries.map(({ text }) => text);
    assert.deepEqual(notes.sort(), ['from the other tab', 'note number 2']);
  });

  it('is found by the very next read, so a command never decides on two moments', async () => {
    const { opened, other } = await twoLooseTabs();
    const moments: number[][] = [];
    await opened.person.write(
      command('look twice', async (tx) => {
        const first = (await tx.list(NOTE)).entries.length;
        if (moments.length === 0) {
          moments.push([]);
          await other.write(add('between two looks'));
        }
        const second = (await tx.list(NOTE)).entries.length;
        moments.push([first, second]);
      }),
    );
    assert.deepEqual(moments, [[], [1, 1]], 'the first run never got its second answer');
  });

  it('refuses the command as stale if it moves on again, with nothing of it written', async () => {
    const { opened, other } = await twoLooseTabs();
    const { person, browser, profile } = opened;
    let runs = 0;
    let before = '';
    await assert.rejects(
      person.write(
        command('never first', async (tx) => {
          runs += 1;
          tx.create(NOTE, { text: 'late' });
          await other.write(add(`first ${String(runs)}`));
          before = await snapshot(browser, profile);
        }),
      ),
      refused('stale'),
    );
    assert.equal(runs, 2);
    assert.equal(await snapshot(browser, profile), before);
    assert.equal(healthCounter(browser.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth), profile), 3, "only the other tab's writes are noted");
  });

  it('is not hidden by a command that keeps an error to itself, or fails for another reason', async () => {
    const { opened, other } = await twoLooseTabs();
    let runs = 0;
    const swallowed = await opened.person.write(
      command('swallows', async (tx) => {
        runs += 1;
        await tx.setting('theme');
        if (runs === 1) await other.write(add('meanwhile'));
        const theme = await tx.setting('theme').catch(() => null);
        tx.create(NOTE, { text: theme === null ? 'decided on nothing' : 'decided on the theme' });
        return theme?.value;
      }),
    );
    assert.deepEqual([runs, swallowed.result], [2, 'auto']);

    runs = 0;
    const onlyLooks = await opened.person.write(
      command('swallows, and writes nothing', async (tx) => {
        runs += 1;
        await tx.setting('theme');
        if (runs === 1) await other.write(add('meanwhile'));
        return (await tx.setting('theme').catch(() => null))?.value ?? 'made up';
      }),
    );
    assert.deepEqual([runs, onlyLooks.result], [2, 'auto']);

    runs = 0;
    const later = await opened.person.write(
      command('gives up', async (tx) => {
        runs += 1;
        if (runs === 1) await other.write(add('meanwhile again'));
        const theme = await tx.setting('theme').catch(() => null);
        if (theme === null) throw new Error('No theme.');
        return theme.value;
      }),
    );
    assert.deepEqual([runs, later.result, later.counter], [2, 'auto', null]);
    const notes = (await opened.person.read((tx) => tx.list(NOTE))).entries.map(({ text }) => text);
    assert.deepEqual(notes.sort(), ['decided on the theme', 'meanwhile', 'meanwhile', 'meanwhile again']);
  });

  it('is noticed under the Web Lock too: a write that went round it is not written over', async () => {
    const opened = await withPerson();
    const { person, browser, profile } = opened;
    const round = async (): Promise<void> => {
      const counter = await person.counter();
      await rawPut(browser, profile, 'meta', [{ key: 'counter', v: 1, device: opened.device.device, value: counter + 1 }]);
    };
    let runs = 0;
    const written = await person.write(
      command('once', async (tx) => {
        runs += 1;
        if (runs === 1) await round();
        return tx.create(NOTE, { text: 'after all' }).id;
      }),
    );
    assert.deepEqual([runs, written.counter], [2, 3]);
    await assert.rejects(person.write(command('always', async (tx) => { tx.create(NOTE, { text: 'never' }); await round(); })), refused('stale'));
    assert.deepEqual((await person.read((tx) => tx.list(NOTE))).entries.map(({ text }) => text), ['after all']);
  });

  it('is closed to a key it is no longer sealed with: nothing is read or written under the old one', async () => {
    for (const withoutWebLocks of [false, true]) {
      const { browser, person, profile } = await withPerson(undefined, new FakeBrowser({ withoutWebLocks }));
      const marker = await keyMarkerOf({ browser, profile });
      const change = async (): Promise<void> => rawPut(browser, profile, 'meta', [{ ...marker, id: 'f'.repeat(32) }]);
      let before = '';
      await assert.rejects(
        person.write(
          command('mid-way', async (tx) => {
            tx.create(NOTE, { text: 'under the old key' });
            await change();
            before = await snapshot(browser, profile);
          }),
        ),
        refused('stale'),
      );
      await assert.rejects(person.write(add('later')), refused('stale'));
      await assert.rejects(person.read((tx) => tx.settings()), refused('stale'));
      await assert.rejects(person.counter(), refused('stale'));
      assert.equal(await snapshot(browser, profile), before);
    }
  });

  it('is read at one moment: a reader that looks twice starts again', async () => {
    const { opened, other } = await twoLooseTabs();
    let runs = 0;
    const read = async (always: boolean): Promise<readonly number[]> =>
      opened.person.read(async (tx) => {
        runs += 1;
        const first = (await tx.list(NOTE)).entries.length;
        if (always || runs === 1) await other.write(add(`meanwhile ${String(runs)}`));
        return [first, (await tx.list(NOTE)).entries.length];
      });
    assert.deepEqual(await read(false), [1, 1]);
    assert.equal(runs, 2);
    await assert.rejects(read(true), refused('stale'), 'without Web Locks nothing can hold the other tab off');
  });
});

describe('two tabs', () => {
  it('lose nothing without Web Locks: every save that was reported is there, and every other one was refused', async () => {
    const { opened, other } = await twoLooseTabs();
    const writes = Array.from({ length: 24 }, async (_unused, at) => {
      const text = `note ${String(at)}`;
      try {
        return { text, counter: (await (at % 2 === 0 ? opened.person : other).write(add(text))).counter };
      } catch (error) {
        assert.ok(refused('stale')(error), String(error));
        return { text, counter: null };
      }
    });
    const saved = (await Promise.all(writes)).filter(({ counter }) => counter !== null);
    const notes = (await opened.person.read((tx) => tx.list(NOTE))).entries.map(({ text }) => text);
    assert.deepEqual(notes.sort(), saved.map(({ text }) => text).sort());
    assert.deepEqual(saved.map(({ counter }) => Number(counter)).sort((a, b) => a - b), saved.map((_saved, at) => at + 2), 'each its own counter');
  });

  it('are not needed for turns: one tab without Web Locks still makes all its own writes, in order', async () => {
    const { person } = await withPerson(undefined, new FakeBrowser({ withoutWebLocks: true }));
    const written = await Promise.all(Array.from({ length: 12 }, async (_unused, at) => person.write(add(`note ${String(at)}`))));
    assert.deepEqual(written.map(({ counter }) => counter), written.map((_written, at) => at + 2));
    await assert.rejects(person.write(command('fails', async () => Promise.reject(new Error('one fails')))), /one fails/u);
    assert.equal((await person.write(add('the next goes on'))).counter, 14);
  });


  it('serialise their writes under the Web Lock and tell each other what changed', async () => {
    const { browser, profile, device } = await withPerson();
    const tabA = createStorage(browser.tab(), TEST_KINDS);
    const tabB = createStorage(browser.tab(), TEST_KINDS);
    const [openA, openB] = await Promise.all([tabA.openPerson(profile, device.device), tabB.openPerson(profile, device.device)]);
    assert.ok(openA.status === 'open' && openB.status === 'open');
    const heard: ChangeNotice[] = [];
    tabB.onNotice((notice) => heard.push(notice));

    const both = await Promise.all(
      Array.from({ length: 6 }, (_, index) => {
        const store = index % 2 === 0 ? openA.store : openB.store;
        return store.write(command(`add ${String(index)}`, async (tx) => Promise.resolve(tx.create(NOTE, { text: `note ${String(index)}` }))));
      }),
    );
    assert.deepEqual(both.map((written) => written.counter).sort((a, b) => Number(a) - Number(b)), [2, 3, 4, 5, 6, 7]);
    assert.equal((await openA.store.read((tx) => tx.list(NOTE))).entries.length, 6);
    await settle();
    assert.deepEqual(
      heard.map((notice) => (notice.database === 'person' ? notice.counter : 0)).sort((a, b) => a - b),
      [2, 4, 6],
      "tab B hears tab A's writes, never its own",
    );
    tabA.close();
    tabB.close();
    browser.close();
  });

  it("waits behind another tab's write lock, and writes nothing until the other tab lets go", async () => {
    const { browser, person, profile } = await withPerson();
    const name = `${LOCKS.person}${profile}`;
    const letGo: (() => void)[] = [];
    const holding = new Promise<void>((resolve) => {
      letGo.push(resolve);
    });
    const order: string[] = [];
    await new Promise<void>((held) => {
      void navigator.locks.request(name, async () => {
        held();
        await holding;
        order.push('the other tab let go');
      });
    });
    const before = await snapshot(browser, profile);
    const writing = person.write(command('add', async (tx) => Promise.resolve(tx.create(NOTE, { text: 'after the other tab' }))));
    await until(async () => (await navigator.locks.query()).pending?.some((lock) => lock.name === name) === true);
    assert.equal(await snapshot(browser, profile), before, 'nothing is written while the other tab holds the lock');
    for (const free of letGo) free();
    const written = await writing;
    order.push('written');
    assert.deepEqual(order, ['the other tab let go', 'written']);
    assert.equal(written.counter, 2);
  });

  it('opens the device database once per tab, with one device id', async () => {
    const { browser, storage } = await withPerson();
    const other = createStorage(browser.tab(), TEST_KINDS);
    const [first, second] = await Promise.all([openDevice(storage), openDevice(other)]);
    assert.equal(first.device, second.device);
    other.close();
  });
});
