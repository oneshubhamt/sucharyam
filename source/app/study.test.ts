/**
 * The study setup's commands over the real data layer (DATA §2): one setup per person, saved and removed
 * with undo, and never decided over one this version cannot read.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { KINDS } from '../domain/kinds-table.ts';
import { StorageRefused } from '../domain/store.ts';
import { STUDY_SETUP, type StudySetup } from '../domain/study-setup.ts';
import { checkStudyDraft } from '../core/study.ts';
import { dayText } from '../domain/time.ts';
import { plant, withPerson, type Opened } from '../../tests/browser/setup.ts';
import { ErrorLog } from './diagnostics.ts';
import { Session } from './session.ts';
import { OPTIONAL_LOGS, removeStudySetup, saveStudySetup } from './study.ts';

const TODAY = dayText(Temporal.PlainDate.from('2026-12-22'));

function setup(code: string, operationDay = '', logs: readonly string[] = []): StudySetup {
  const checked = checkStudyDraft({ code, operationDay, logs }, TODAY);
  assert.ok(checked.ok);
  return checked.setup;
}

async function open(): Promise<{ readonly opened: Opened; readonly session: Session }> {
  const opened = await withPerson(KINDS);
  const profile = { id: opened.profile, name: 'Me' };
  return { opened, session: new Session({ storage: opened.storage, device: opened.device, person: opened.person, profile, now: () => opened.browser.clock.now, errors: new ErrorLog() }) };
}

describe('the study setup', () => {
  it('is none until saved, then what was saved, and one undo takes it back', async () => {
    const { session } = await open();
    assert.deepEqual(await session.study(), { setup: null, held: false });
    await session.run('Saved', saveStudySetup(setup('TKR-012', '2027-02-10', ['weekly-steps'])));
    const { setup: stored } = await session.study();
    assert.deepEqual([stored?.code, stored?.operationDay, stored?.logs], ['TKR-012', '2027-02-10', ['weekly-steps']]);
    assert.equal(await session.undoLast(), true);
    assert.deepEqual(await session.study(), { setup: null, held: false });
  });

  it('stays one record when changed: an operation date taken out is gone, and saving the same writes nothing', async () => {
    const { opened, session } = await open();
    await session.run('Saved', saveStudySetup(setup('TKR-012', '2027-02-10')));
    await session.run('Saved', saveStudySetup(setup('TKR-013')));
    const listed = await opened.person.read((tx) => tx.list(STUDY_SETUP));
    assert.equal(listed.entries.length, 1);
    assert.equal(listed.entries[0]?.code, 'TKR-013');
    assert.ok(!Object.hasOwn(listed.entries[0], 'operationDay'), 'missing is stored as missing');
    const same = await session.run('Saved', saveStudySetup(setup('TKR-013')));
    assert.deepEqual(same.changes, []);
  });

  it('can be removed, and undo brings it back as it was', async () => {
    const { session } = await open();
    await session.run('Saved', saveStudySetup(setup('TKR-012')));
    await session.run('Removed', removeStudySetup());
    assert.equal((await session.study()).setup, null);
    await session.undoLast();
    assert.equal((await session.study()).setup?.code, 'TKR-012');
  });

  it('is not brought back beside a newer one: that would hide it', async () => {
    const { opened, session } = await open();
    await session.run('Saved', saveStudySetup(setup('TKR-001')));
    await session.run('Removed', removeStudySetup());
    await opened.person.write(saveStudySetup(setup('TKR-002')));
    await assert.rejects(session.undoLast(), (error) => error instanceof StorageRefused && error.reason === 'stale');
    assert.equal((await session.study()).setup?.code, 'TKR-002');
    assert.equal((await opened.person.read((tx) => tx.list(STUDY_SETUP))).entries.length, 1);
  });

  it('comes back whole when two devices had each made one and both were removed', async () => {
    const { opened, session } = await open();
    await opened.person.write({ name: 'two', run: async (tx) => Promise.resolve(['TKR-001', 'TKR-002'].map((code) => tx.create(STUDY_SETUP, setup(code)))) });
    await session.run('Removed', removeStudySetup());
    assert.equal(await session.undoLast(), true);
    assert.equal((await opened.person.read((tx) => tx.list(STUDY_SETUP))).entries.length, 2);
  });

  it('is held, not replaced or removed, when a newer version saved it', async () => {
    const { opened, session } = await open();
    await session.run('Saved', saveStudySetup(setup('TKR-012')));
    const { setup: stored } = await session.study();
    assert.ok(stored !== null);
    await plant(opened.browser, opened.profile, 'records', [{ ...stored, v: 2 }]);
    assert.deepEqual(await session.study(), { setup: null, held: true });
    for (const command of [saveStudySetup(setup('TKR-099')), removeStudySetup()]) {
      await assert.rejects(session.run('x', command), (error) => error instanceof StorageRefused && error.reason === 'held');
    }
    assert.deepEqual(await session.study(), { setup: null, held: true }, 'untouched');
  });

  it('offers weekly steps as a log (owner, 16 Dec 2026)', () => {
    assert.deepEqual(OPTIONAL_LOGS, ['weekly-steps']);
  });
});
