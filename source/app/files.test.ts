/** The study's file as a phone makes it (RESEARCH §2, 7): each answer with its component, versions and amounts, and nothing that says who. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { openStudyFile, type OpenedStudyFile } from '../data/files/study-file.ts';
import { newCode } from '../data/files/locked-file.ts';
import { makeStudyKey, openStudyKey } from '../data/files/study-key.ts';
import { KINDS } from '../domain/kinds-table.ts';
import { occurrenceKey } from '../domain/occurrence.ts';
import { isStudyCode } from '../domain/study-setup.ts';
import { dayText } from '../domain/time.ts';
import { withPerson } from '../../tests/browser/setup.ts';
import { ErrorLog } from './diagnostics.ts';
import { fileOf, makeExport, type MadeExport } from './files.ts';
import { recordAnswer, recordMeasure, saveProgramme } from './programme.ts';
import { Session } from './session.ts';
import { saveStudySetup } from './study.ts';

const TODAY = dayText(Temporal.PlainDate.from('2026-12-07'));
const OPERATION = dayText(Temporal.PlainDate.from('2027-01-20'));
const PLAN = { id: 'before-surgery', version: 1 } as const;

async function exported(): Promise<{ readonly made: MadeExport; readonly file: OpenedStudyFile; readonly code: string }> {
  const { browser, storage, device, person, profile } = await withPerson(KINDS);
  const engine = browser.tab();
  const session = new Session({ storage, device, person, profile: { id: profile, name: 'Maa' }, now: () => browser.clock.now, errors: new ErrorLog() });
  const code = 'TKR-012';
  assert.ok(isStudyCode(code));
  await session.run(null, saveStudySetup({ code, operationDay: OPERATION, logs: ['weekly-steps'] }));
  await session.run(null, saveProgramme({ plan: PLAN, level: 1, from: TODAY }));
  const shown = (item: string, exercise: string): Parameters<typeof recordAnswer>[0] => ({ occ: occurrenceKey(item, TODAY, 'any-time'), day: TODAY, plan: PLAN, exercise: { id: exercise, version: 1 } });
  await session.run(null, recordAnswer(shown('heel-slide', 'heel-slide'), { state: 'partly', did: { sets: 1 } }));
  await session.run(null, recordAnswer(shown('balance', 'weight-shift'), { state: 'not-today' }));
  await session.run(null, recordMeasure('pain', 4, TODAY));
  const keyCode = newCode(engine);
  const key = await makeStudyKey(engine, keyCode);
  const mine = await openStudyKey(engine, key.file.text, keyCode);
  assert.ok(mine?.status === 'read');
  const made = await makeExport(storage, person, [key.publicLine], browser.clock.now, TODAY);
  const file = await openStudyFile(engine, made.text, mine.value);
  assert.ok(file.status === 'read');
  return { made, file: file.value, code };
}

describe("the study's file", () => {
  it('holds each answer as it was given, and what the plan asked for, by the component', async () => {
    const { made, file: { content }, code } = await exported();
    assert.equal(content.code, code);
    assert.equal(made.name, `Sucharyam-2026-12-07-${made.check}.txt`);
    assert.deepEqual([content.count, content.first, content.last, content.unread], [2, TODAY, TODAY, 0]);
    assert.deepEqual(content.sessions.map(({ occ, state, did }) => [occ, state, did]), [
      ['heel-slide:2026-12-07:any-time', 'partly', { sets: 1 }],
      ['balance:2026-12-07:any-time', 'not-today', undefined],
    ]);
    assert.deepEqual(content.asked.map(({ item, component, unit, sets, each, level }) => [item, component, unit, sets, each, level]), [
      ['heel-slide', 'mobility', 'reps', 2, 10, 1],
      ['balance', 'balance', 'reps', 1, 10, 1],
    ]);
    assert.deepEqual(content.measurements.map(({ measure, value }) => [measure, value]), [['pain', 4]]);
    assert.deepEqual(content.measures.map(({ id, unit, covers }) => [id, unit, covers]), [['pain', 'points', 'day'], ['weekly-steps', 'steps', 'week']]);
    assert.ok(content.number > 5, 'it is numbered by the saves on this phone');
  });

  it("does not hold a name, nor the operation's date", async () => {
    const all = JSON.stringify((await exported()).file.content);
    assert.ok(!all.includes('Maa') && !all.includes(OPERATION));
  });

  it('is what a phone set up for a study makes, never a saved copy', () => {
    assert.equal(fileOf({ setup: null, held: false }), 'copy');
    assert.equal(fileOf({ setup: null, held: true }), null, 'a setup that cannot be read may be a patient’s');
  });
});
