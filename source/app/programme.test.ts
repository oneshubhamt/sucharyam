/**
 * A person's programme over the real data layer (DATA §2): it is given, moved on and taken away whole, and what is
 * said of an exercise or of the day's pain is one fact, corrected in place, taken back, and undone.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { KINDS } from '../domain/kinds-table.ts';
import { occurrenceKey } from '../domain/occurrence.ts';
import type { ReadTx } from '../domain/store.ts';
import { StorageRefused } from '../domain/store.ts';
import { dayText, type IsoDay } from '../domain/time.ts';
import { plant, withPerson, type Opened } from '../../tests/browser/setup.ts';
import { ErrorLog } from './diagnostics.ts';
import { markSupervised, readProgramme, recordAnswer, recordMeasure, removeProgramme, saveProgramme, takeBackAnswer, type ProgrammeReading, type Shown, type StoredProgramme } from './programme.ts';
import { Session } from './session.ts';

const on = (text: string): IsoDay => dayText(Temporal.PlainDate.from(text));
const TODAY = on('2026-12-23');
const PLAN = { id: 'before-surgery', version: 1 } as const;

const shown = (day: IsoDay = TODAY): Shown => ({ occ: occurrenceKey('heel-slide', day, 'any-time'), day, plan: PLAN, exercise: { id: 'heel-slide', version: 1 } });
const refused = (reason: string) => (error: unknown): boolean => error instanceof StorageRefused && error.reason === reason;

async function open(): Promise<{ readonly opened: Opened; readonly session: Session }> {
  const opened = await withPerson(KINDS);
  const profile = { id: opened.profile, name: 'Me' };
  return { opened, session: new Session({ storage: opened.storage, device: opened.device, person: opened.person, profile, now: () => opened.browser.clock.now, errors: new ErrorLog() }) };
}


const reading = async (opened: Opened): Promise<StoredProgramme> => opened.person.read(async (tx: ReadTx) => readProgramme(tx, TODAY));

describe('a programme', () => {
  it('is none until given, stays one record when moved on, and undo puts the level back', async () => {
    const { opened, session } = await open();
    assert.deepEqual(await reading(opened), { programme: null, week: [], pain: null, steps: null, held: false });
    await session.run('Given', saveProgramme({ plan: PLAN, level: 1, from: TODAY }));
    await session.run('Moved', saveProgramme({ plan: PLAN, level: 2, from: TODAY }));
    assert.equal((await reading(opened)).programme?.level, 2);
    await session.undoLast();
    assert.equal((await reading(opened)).programme?.level, 1);
    await session.run('Removed', removeProgramme());
    assert.equal((await reading(opened)).programme, null);
  });
});

describe('what is said of an exercise', () => {
  it('is one fact: an answer changed takes the place of the first and keeps when it was done', async () => {
    const { opened, session } = await open();
    await session.run('Done', recordAnswer(shown(), { state: 'done', pain: 1 }));
    const [first] = (await reading(opened)).week;
    opened.browser.clock.now = opened.browser.clock.now.add({ minutes: 30 });
    await session.run('Partly', recordAnswer(shown(), { state: 'partly', did: { sets: 2 } }));
    const { week } = await reading(opened);
    assert.equal(week.length, 1);
    assert.deepEqual([week[0]?.state, week[0]?.did, week[0]?.pain, week[0]?.at], ['partly', { sets: 2 }, 1, first?.at]);
    assert.deepEqual([week[0]?.plan, week[0]?.exercise], [PLAN, { id: 'heel-slide', version: 1 }]);
    await session.undoLast();
    assert.deepEqual((await reading(opened)).week.map(({ state }) => state), ['done']);
  });

  it('takes each thing said by itself, however fast they come, and shows it as it will be stored', async () => {
    const { opened, session } = await open();
    const says = [{ state: 'partly' }, { did: { sets: 1 } }, { pain: 1 }, { did: null }, { did: { sets: 2 } }] as const;
    const ahead = says.reduce<ProgrammeReading>((now, said) => recordAnswer(shown(), said).shown(now), await reading(opened));
    assert.deepEqual(ahead.week.map(({ state, did, pain }) => [state, did, pain]), [['partly', { sets: 2 }, 1]]);
    await Promise.all(says.map(async (said) => session.run(null, recordAnswer(shown(), said))));
    const only = async (): Promise<unknown> => (await reading(opened)).week.map(({ state, did, pain }) => [state, did, pain]);
    assert.deepEqual(await only(), [['partly', { sets: 2 }, 1]]);
    await session.run(null, recordAnswer(shown(), { state: 'done' }));
    assert.deepEqual(await only(), [['done', undefined, 1]], 'how much belongs to partly');
    const before = (await reading(opened)).week[0]?.at;
    opened.browser.clock.now = opened.browser.clock.now.add({ hours: 8 });
    await session.run(null, recordAnswer(shown(), { state: 'not-today' }));
    assert.deepEqual(await only(), [['not-today', undefined, undefined]], 'nothing hurt in what was not done');
    await session.run(null, recordAnswer(shown(), { state: 'done' }));
    assert.notEqual((await reading(opened)).week[0]?.at, before, 'it was done now, not this morning');
    await session.run(null, takeBackAnswer(shown()));
    await session.run(null, recordAnswer(shown(), { pain: 2 }));
    assert.deepEqual(await only(), [], 'a pain said of an answer just taken back is of nothing');
  });

  it('is marked supervised for the whole day, which a correction keeps, and unmarked again', async () => {
    const { opened, session } = await open();
    const marks = async (): Promise<unknown> => (await reading(opened)).week.map(({ day, state, pain, supervised }) => [day, state, pain, supervised]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    await session.run('Yesterday', recordAnswer(shown(on('2026-12-22')), { state: 'done' }));
    await session.run('Done', recordAnswer(shown(), { state: 'done', pain: 1 }));
    await session.run('With them', markSupervised(TODAY, true));
    assert.deepEqual(await marks(), [['2026-12-22', 'done', undefined, undefined], ['2026-12-23', 'done', 1, true]]);
    await session.run('Partly', recordAnswer(shown(), { state: 'partly' }));
    assert.deepEqual(await marks(), [['2026-12-22', 'done', undefined, undefined], ['2026-12-23', 'partly', 1, true]]);
    await session.run('Not with them', markSupervised(TODAY, false));
    assert.deepEqual(await marks(), [['2026-12-22', 'done', undefined, undefined], ['2026-12-23', 'partly', 1, undefined]]);
  });

  it('can be taken back, and is not brought back beside a newer answer', async () => {
    const { opened, session } = await open();
    await session.run('Yesterday', recordAnswer(shown(on('2026-12-22')), { state: 'done' }));
    await session.run('Done', recordAnswer(shown(), { state: 'done' }));
    await session.run('Taken back', takeBackAnswer(shown()));
    assert.deepEqual((await reading(opened)).week.map(({ day }) => day), ['2026-12-22']);
    assert.equal(await session.undoLast(), true, 'yesterday’s answer does not stand in its way');
    await session.run('Taken back', takeBackAnswer(shown()));
    await opened.person.write(recordAnswer(shown(), { state: 'not-today' }));
    await assert.rejects(session.undoLast(), refused('stale'));
    assert.deepEqual((await reading(opened)).week.map(({ state }) => state).sort(), ['done', 'not-today']);
  });

  it('is of this week, from its Monday, and nothing is decided over an answer a newer version saved', async () => {
    const { opened, session } = await open();
    await session.run('Last week', recordAnswer(shown(on('2026-12-20')), { state: 'done' }));
    await session.run('Monday', recordAnswer(shown(on('2026-12-21')), { state: 'done' }));
    await session.run('Today', recordAnswer(shown(), { state: 'done' }));
    const { week } = await reading(opened);
    assert.deepEqual(week.map(({ day }) => day), ['2026-12-21', '2026-12-23']);
    const [, latest] = week;
    assert.ok(latest !== undefined);
    await plant(opened.browser, opened.profile, 'facts', [{ ...latest, v: 2 }]);
    assert.equal((await reading(opened)).held, true);
    await assert.rejects(session.run('x', recordAnswer(shown(), { state: 'partly' })), refused('held'));
  });
});

describe('the day’s pain', () => {
  it('is one number a day from 0 to 10, changed in place; a day without one is a gap, never a zero', async () => {
    const { opened, session } = await open();
    await session.run('Pain', recordMeasure('pain', 3, TODAY));
    await session.run('Pain', recordMeasure('pain', 0, TODAY));
    assert.equal((await reading(opened)).pain?.value, 0);
    await session.undoLast();
    assert.equal((await reading(opened)).pain?.value, 3);
    assert.equal((await opened.person.read(async (tx) => readProgramme(tx, on('2026-12-24')))).pain, null);
    await session.run('None', recordMeasure('pain', null, TODAY));
    assert.equal((await reading(opened)).pain, null, 'taken away, it is a gap again');
    for (const value of [-1, 11, 4.5]) await assert.rejects(session.run('Pain', recordMeasure('pain', value, TODAY)), refused('invalid'));
  });
});
