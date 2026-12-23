/**
 * Running commands for a person (DATA §1–2): undo restores, within its few seconds and never over newer
 * work; the word for light or dark follows the setting; persistent storage is asked for at the first real save;
 * errors are noted for diagnostics without content.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { RULES } from '../core/rules.ts';
import { StorageRefused, type Command } from '../domain/store.ts';
import { NOTE } from '../../tests/fixtures/kinds.ts';
import { FakeBrowser, FakePersistence } from '../../tests/browser/fake-browser.ts';
import { snapshot, withPerson, type Opened } from '../../tests/browser/setup.ts';
import { IdbPersonStore } from '../data/person-store.ts';
import { choosePresentation, changeScale, setSetting } from './commands.ts';
import { ErrorLog } from './diagnostics.ts';
import { Session } from './session.ts';

function sessionFor(opened: Opened, errors = new ErrorLog()): Session {
  const profile = { id: opened.profile, name: 'Maa' };
  return new Session({ storage: opened.storage, device: opened.device, person: opened.person, profile, now: () => opened.browser.clock.now, errors });
}

const addNote = (text: string): Command<string> => ({
  name: 'add note',
  run: async (tx) => Promise.resolve(tx.create(NOTE, { text }).id),
});

function startupTheme(browser: FakeBrowser): string | null {
  return browser.localStorage.getItem(LOCAL_STORAGE_KEYS.theme);
}

describe('undo', () => {
  it('restores: adding then undoing leaves no trace of the content', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    const before = await opened.person.read((tx) => tx.list(NOTE));
    await session.run('Note added', addNote('one'));
    assert.equal(session.undo.offer(opened.browser.clock.now)?.label, 'Note added');
    assert.equal(await session.undoLast(), true);
    const after = await opened.person.read((tx) => tx.list(NOTE));
    assert.deepEqual(after, before);
  });

  it('restores a setting, and the next page opens as it says each time', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    await session.run('Dark', setSetting('theme', 'dark'));
    assert.equal(startupTheme(opened.browser), 'dark');
    await session.undoLast();
    assert.equal((await opened.person.read((tx) => tx.setting('theme')))?.value, 'auto');
    assert.equal(startupTheme(opened.browser), null, 'as the device');
  });

  it(`is offered for ${String(RULES.undoSeconds)} seconds, then the record itself is corrected instead`, async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    await session.run('Note added', addNote('one'));
    opened.browser.clock.advance({ seconds: RULES.undoSeconds - 1 });
    assert.notEqual(session.undo.offer(opened.browser.clock.now), null);
    opened.browser.clock.advance({ seconds: 1 });
    assert.equal(session.undo.offer(opened.browser.clock.now), null);
    assert.equal(await session.undoLast(), false);
    assert.equal((await opened.person.read((tx) => tx.list(NOTE))).entries.length, 1);
  });

  it('never overwrites newer work: undo is refused, and nothing changes, if the entry changed since', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    const { result: id } = await session.run('Note added', addNote('one'));
    const note = await opened.person.read((tx) => tx.get(NOTE, id));
    assert.ok(note !== null);
    await opened.person.write({ name: 'other tab edits', run: async (tx) => tx.replace(NOTE, note, { text: 'edited elsewhere' }) });
    const before = await snapshot(opened.browser, opened.profile);
    await assert.rejects(session.undoLast(), (error: unknown) => error instanceof StorageRefused && error.reason === 'stale');
    assert.equal(await snapshot(opened.browser, opened.profile), before);
  });

  it('can be tried again when it could not be written, but not once something newer can be undone', async () => {
    const opened = await withPerson();
    assert.ok(opened.person instanceof IdbPersonStore);
    const session = sessionFor(opened);
    await session.run('Dark', setSetting('theme', 'dark'));
    const mend = opened.person.observe(() => {
      throw new DOMException('The disk is full.', 'QuotaExceededError');
    });
    opened.browser.clock.advance({ seconds: RULES.undoSeconds - 1 });
    await assert.rejects(session.undoLast(), /full/u);
    mend();
    opened.browser.clock.advance({ seconds: RULES.undoSeconds - 1 });
    assert.equal(session.undo.offer(opened.browser.clock.now)?.label, 'Dark', 'for as long again');
    const taken = session.undo.take(opened.browser.clock.now);
    assert.ok(taken !== null);
    await session.run('Note', addNote('newer'));
    session.undo.giveBack(taken, opened.browser.clock.now);
    assert.equal(session.undo.offer(opened.browser.clock.now)?.label, 'Note');
  });

  it('keeps the earlier offer when a command changed nothing', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    await session.run('Dark', setSetting('theme', 'dark'));
    await session.run('Dark again', setSetting('theme', 'dark'));
    assert.equal(session.undo.offer(opened.browser.clock.now)?.label, 'Dark');
  });
});

describe('a session', () => {
  it('asks for persistent storage at the first real save, once', async () => {
    const persistence = new FakePersistence(true);
    const opened = await withPerson(undefined, new FakeBrowser({ persistence }));
    const session = sessionFor(opened);
    assert.equal(session.persistence, 'not-asked');
    await session.run('Same', setSetting('lang', 'hi'));
    assert.equal(persistence.asked, 0, 'a command that changed nothing is not a save');
    await session.run('Note', addNote('one'));
    await session.run('Note', addNote('two'));
    await session.answered;
    assert.equal(persistence.asked, 1);
    assert.equal(session.persistence, 'granted');
  });

  it('saves on, and settles, while the browser waits for the person to answer whether it keeps the data', async () => {
    const persistence = new FakePersistence(true);
    persistence.persist = async () => new Promise<boolean>(() => undefined);
    const opened = await withPerson(undefined, new FakeBrowser({ persistence }));
    const session = sessionFor(opened);
    await session.run('Note', addNote('one'));
    await session.run('Note', addNote('two'));
    await session.settled();
    assert.equal((await opened.person.read((tx) => tx.list(NOTE))).entries.length, 2);
    assert.equal(session.persistence, 'not-asked');
  });

  it('has saved what it saved, though what follows a save fails: the word for the theme, the answer about keeping the data', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    opened.browser.localStorage.blocked = true;
    opened.device.close();
    const written = await session.run('Dark', setSetting('theme', 'dark'));
    assert.equal(written.changes.length, 1);
    assert.equal((await opened.person.read((tx) => tx.setting('theme')))?.value, 'dark');
    await session.answered;
    assert.equal(session.persistence, 'granted', 'the browser was asked, though its answer could not be kept');
  });

  it('is settled only once every write under way has ended, one that failed and one begun meanwhile included', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    await session.settled();
    const ended: string[] = [];
    const first = session.run('Note', addNote('one')).then(() => {
      ended.push('first');
    });
    const second = session.run('Note', addNote('x'.repeat(5000))).catch(() => {
      ended.push('refused');
    });
    await session.settled();
    assert.deepEqual([...ended].sort(), ['first', 'refused']);
    await Promise.all([first, second]);
  });

  it('keeps the text size within the rules', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    const scale = async (): Promise<number | undefined> => (await opened.person.read((tx) => tx.setting('scale')))?.value;
    const steps = (RULES.textScaleMax - RULES.textScaleMin) / RULES.textScaleStep;
    for (let step = 0; step <= steps; step += 1) await session.run('Smaller', changeScale(-1));
    assert.equal(await scale(), RULES.textScaleMin);
    // Asked for together, each step counts from the one before it.
    await Promise.all(Array.from({ length: steps - 1 }, () => session.run('Bigger', changeScale(1))));
    assert.equal(await scale(), RULES.textScaleMax - RULES.textScaleStep);
    await session.run('Bigger', changeScale(1));
    await session.run('Bigger', changeScale(1));
    assert.equal(await scale(), RULES.textScaleMax);
  });

  it('notes a failed command for diagnostics, by its name and reason only, and passes the error on', async () => {
    const opened = await withPerson();
    const errors = new ErrorLog();
    const session = sessionFor(opened, errors);
    const secret = 'my private note '.repeat(20);
    await assert.rejects(session.run('Note', addNote(secret)), StorageRefused);
    const notes = errors.list();
    assert.equal(notes.length, 1);
    assert.deepEqual({ where: notes[0]?.where, name: notes[0]?.name, reason: notes[0]?.reason }, { where: 'add note', name: 'StorageRefused', reason: 'invalid' });
    assert.ok(!JSON.stringify(notes).includes('private'));
  });
});

describe('moving to another presentation', () => {
  it('sets the presentation and its text size in one write, which one undo puts back', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    const original = await session.settings();
    assert.ok(original !== null);
    const counter = await opened.person.counter();
    assert.deepEqual([original.presentation, original.scale], ['simple', RULES.simpleScale]);
    const written = await session.run('Screens changed', choosePresentation('gym', RULES.textScaleMin));
    assert.deepEqual(written.changes.map((change) => change.id).sort(), ['presentation', 'scale']);
    assert.equal(await opened.person.counter(), counter + 1, 'one batch');
    const settings = await session.settings();
    assert.deepEqual([settings?.presentation, settings?.scale], ['gym', RULES.textScaleMin]);
    assert.equal(await session.undoLast(), true);
    const restored = await session.settings();
    assert.deepEqual([restored?.presentation, restored?.scale], [original.presentation, original.scale]);
    assert.equal(await opened.person.counter(), counter + 2, 'undo is a write of its own');
  });

  it('writes nothing for a setting already at its value, and keeps a size within the bounds', async () => {
    const opened = await withPerson();
    const session = sessionFor(opened);
    const now = await session.settings();
    assert.ok(now !== null);
    const same = await session.run('Screens changed', choosePresentation(now.presentation, now.scale));
    assert.deepEqual(same.changes, []);
    await session.run('Screens changed', choosePresentation('gym', RULES.textScaleMax * 3));
    assert.equal((await session.settings())?.scale, RULES.textScaleMax);
  });
});
