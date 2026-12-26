/** The researcher's spreadsheet (SECURITY §4): every answer with what was asked, what does not agree, and no cell that runs. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sessionEntry, studyExport } from '../../tests/fixtures/study.ts';
import { csvText } from './csv.ts';
import { TABLE_HEAD, tableOf, warningsOf, type StudyFile } from './study-table.ts';

const SUM = 'a'.repeat(64);
const file = (fields: Parameters<typeof studyExport>[0] = {}, sum = SUM): StudyFile => ({ content: studyExport(fields), sum });
/** A later file of the same phone, with the same answers. */
const LATER = { made: '2026-12-26T05:30:00.000Z', day: '2026-12-26', number: 9 };
const MEASURED = '2b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c01';
const ANOTHER_PHONE = 'inst_iphone_safari_mj1u0xk0_0a1b2c3d';

const measured = (measure: string, day: string, value: number): unknown => ({ id: MEASURED, kind: 'measurement', v: 1, at: `${day}T05:30:00.000Z`, rev: sessionEntry(0, '2026-12-22').rev, day, measure, value, how: 'entered' });

/** A row by its columns' names. */
const named = (row: readonly unknown[] | undefined): Readonly<Record<string, unknown>> => Object.fromEntries(TABLE_HEAD.map((name, at) => [name, row?.[at]]));

describe("the researcher's table", () => {
  it('has one row for each answer, in the order of the days, with what was asked for and what was done', () => {
    const rows = tableOf([file()]).map(named);
    assert.deepEqual(rows.map((row) => [row['Study code'], row['Day'], row['Component'], row['Exercise'], row['Answer'], row['Sets asked'], row['Each set asked'], row['Unit'], row['Sets done'], row['Each set done'], row['Supervised']]), [
      ['TKR-012', '2026-12-22', 'mobility', 'Heel slide', 'done', 2, 10, 'reps', 2, 10, 'no'],
      ['TKR-012', '2026-12-23', 'mobility', 'Heel slide', 'partly', 2, 10, 'reps', 1, null, 'yes'],
    ]);
    assert.match(String(rows[0]?.['Check number']), /^\d{4} \d{4}$/u);
  });

  it('takes the last file of each phone, since it holds all that the earlier ones do', () => {
    const later = file({ made: '2026-12-26T05:30:00.000Z', day: '2026-12-26', number: 9, sessions: [sessionEntry(0, '2026-12-22'), sessionEntry(1, '2026-12-23', { state: 'partly', did: { sets: 1 }, supervised: true }), sessionEntry(2, '2026-12-25')] });
    assert.equal(tableOf([later, file()]).length, 3);
    assert.deepEqual(warningsOf([later, file()]), []);
  });
});

describe('what the reader warns of', () => {
  it('a code from another phone', () => {
    assert.deepEqual(warningsOf([file(), file({ phone: ANOTHER_PHONE })]), [{ what: 'another-phone', code: 'TKR-012' }]);
  });

  it('a code that was corrected: every answer stands once, under the last', () => {
    const files = [file(), file({ ...LATER, code: 'TKR-021' })];
    assert.deepEqual(warningsOf(files), [{ what: 'another-code', codes: ['TKR-012', 'TKR-021'], now: 'TKR-021' }]);
    assert.deepEqual(tableOf(files).map(named).map((row) => row['Study code']), ['TKR-021', 'TKR-021']);
  });

  it('a phone given to someone else, or that began again: nobody loses an answer', () => {
    const others = { ...LATER, person: 'prof_0a1b2c3d4e5f60718293a4b5c6d7e8f9', number: 3, sessions: [sessionEntry(2, '2026-12-25')] };
    const given = [file(), file({ ...others, code: 'TKR-013' })];
    assert.deepEqual(warningsOf(given), [{ what: 'shared-phone', codes: ['TKR-012', 'TKR-013'] }]);
    assert.deepEqual(tableOf(given).map(named).map((row) => row['Study code']), ['TKR-012', 'TKR-012', 'TKR-013']);
    const again = [file(), file(others)];
    assert.deepEqual(warningsOf(again), [{ what: 'began-again', code: 'TKR-012' }]);
    assert.equal(tableOf(again).length, 3);
  });

  it('nothing when an answer was taken back and given again, which then stands once, as it is now', () => {
    const first = file({ made: '2026-12-22T05:30:00.000Z', day: '2026-12-22', number: 4, sessions: [sessionEntry(0, '2026-12-22')] });
    const now = { sessions: [sessionEntry(1, '2026-12-22', { state: 'not-today' }), sessionEntry(2, '2026-12-23')] };
    assert.deepEqual(warningsOf([first, file(now)]), []);
    const rows = [['2026-12-22', 'not-today'], ['2026-12-23', 'done']];
    assert.deepEqual(tableOf([first, file(now)]).map(named).map((row) => [row['Day'], row['Answer']]), rows);
    // Nor does it come back when the clock ran ahead for the first.
    const ahead = file({ made: '2027-06-01T05:30:00.000Z', day: '2027-06-01', number: 4, sessions: [sessionEntry(0, '2026-12-22')] });
    assert.deepEqual(tableOf([ahead, file(now)]).map(named).map((row) => [row['Day'], row['Answer']]), rows);
  });

  it('answers whose plan the app did not know, since their cells are empty', () => {
    assert.deepEqual(warningsOf([file({ asked: [] })]), [{ what: 'no-plan', code: 'TKR-012', entries: 2 }]);
  });

  it('dates and numbers that disagree: the number says which file is the last, and what only the other has is there too', () => {
    const three = [sessionEntry(0, '2026-12-22'), sessionEntry(1, '2026-12-23'), sessionEntry(2, '2026-12-24')];
    // The clock ran ahead when the first file was made.
    const clock = [file({ made: '2027-06-01T05:30:00.000Z', day: '2027-06-01', sessions: three.slice(0, 2) }), file({ number: 20, sessions: three })];
    assert.deepEqual(warningsOf(clock), [{ what: 'out-of-order', code: 'TKR-012' }]);
    assert.equal(tableOf(clock).length, 3);
    // The phone went back to an older state, and went on from there.
    const back = [file({ number: 20, sessions: three.slice(0, 2) }), file({ ...LATER, number: 9, sessions: three.filter((_, place) => place !== 1) })];
    assert.deepEqual(warningsOf(back), [{ what: 'out-of-order', code: 'TKR-012' }]);
    assert.deepEqual(tableOf(back).map(named).map((row) => row['Day']), ['2026-12-22', '2026-12-23', '2026-12-24']);
  });

  it("a day's pain that changed once the day was over, but not a week's steps while they can still be given", () => {
    const [before, after] = [{ measurements: [measured('pain', '2026-12-22', 8)] }, { ...LATER, measurements: [measured('pain', '2026-12-22', 1)] }];
    assert.deepEqual(warningsOf([file(before), file(after)]), [{ what: 'changed', code: 'TKR-012', entries: 1 }]);
    const steps = [{ measurements: [measured('weekly-steps', '2026-12-20', 9000)] }, { ...LATER, measurements: [measured('weekly-steps', '2026-12-20', 9500)] }];
    assert.deepEqual(warningsOf(steps.map((fields) => file(fields))), []);
    assert.deepEqual(tableOf([file(after)]).map(named).filter((row) => row['What'] === 'pain').map((row) => [row['Value'], row['Unit']]), [[1, 'points']]);
  });

  it('answers that changed for days already over, but not for the day the file was made', () => {
    const [first, second] = [sessionEntry(0, '2026-12-23'), sessionEntry(1, '2026-12-24')];
    const later = { made: '2026-12-26T05:30:00.000Z', day: '2026-12-26', number: 9 };
    const sameDay = [first, sessionEntry(1, '2026-12-24', { state: 'not-today' })];
    assert.deepEqual(warningsOf([file({ sessions: [first, second] }), file({ ...later, sessions: sameDay })]), []);
    const earlier = [sessionEntry(0, '2026-12-23', { state: 'not-today' }), second];
    assert.deepEqual(warningsOf([file({ sessions: [first, second] }), file({ ...later, sessions: earlier })]), [{ what: 'changed', code: 'TKR-012', entries: 1 }]);
    assert.deepEqual(warningsOf([file({ sessions: [first, second] }), file({ ...later, sessions: [second] })]), [{ what: 'changed', code: 'TKR-012', entries: 1 }]);
  });

  it('entries the phone could not read', () => {
    assert.deepEqual(warningsOf([file({ unread: 2 })]), [{ what: 'unread', code: 'TKR-012', entries: 2 }]);
  });
});

describe('the spreadsheet', () => {
  it('writes text so that no cell can start a formula, and numbers as numbers', () => {
    const text = csvText(['A', 'B'], [['=1+1', 2], ['+1', -3], ['-1', null], ['@x', 0], ['\t=1', 1], ['say "hi", you', 1], [' =1', 1], ['TKR-012', 1], ['\uFF1D1', 1], ['\u200B=1', 1]]);
    assert.equal(text, '\uFEFF"A","B"\r\n"\'=1+1",2\r\n"\'+1",-3\r\n"\'-1",\r\n"\'@x",0\r\n"\'\t=1",1\r\n"say ""hi"", you",1\r\n"\' =1",1\r\n"TKR-012",1\r\n"\'\uFF1D1",1\r\n"\'\u200B=1",1\r\n');
  });
});
