/** Checking a study setup as typed (RESEARCH §2): forgiving about how a code is typed, plain about what is wrong. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dayText } from '../domain/time.ts';
import { RULES } from './rules.ts';
import { checkStudyDraft, operationBounds, tidyCode, type StudyDraft } from './study.ts';

const TODAY = dayText(Temporal.PlainDate.from('2026-12-22'));

function check(part: Partial<StudyDraft>): ReturnType<typeof checkStudyDraft> {
  return checkStudyDraft({ code: 'TKR-012', operationDay: '', logs: [], ...part }, TODAY);
}

describe('a study setup as typed', () => {
  it('tidies a code: capitals, and one hyphen for whatever joined its parts', () => {
    for (const typed of ['tkr-012', ' TKR 012 ', 'tkr – 012', 'Tkr--012', 'ｔｋｒ-012']) assert.equal(tidyCode(typed), 'TKR-012', typed);
  });

  it('gives what to save: no operation date when none was typed, and each log once', () => {
    assert.deepEqual(check({ code: 'tkr 012', logs: ['weekly-steps', 'weekly-steps'] }), { ok: true, setup: { code: 'TKR-012', logs: ['weekly-steps'] } });
    assert.deepEqual(check({ operationDay: '2027-02-10' }), { ok: true, setup: { code: 'TKR-012', operationDay: '2027-02-10', logs: [] } });
  });

  it('says which fields are wrong, both when both are', () => {
    assert.deepEqual(check({ code: '' }), { ok: false, wrong: ['code'] });
    assert.deepEqual(check({ code: 'Sunita', operationDay: '2072-02-10' }), { ok: false, wrong: ['code', 'operationDay'] });
    assert.deepEqual(check({ operationDay: '0027-02-10' }), { ok: false, wrong: ['operationDay'] }, 'a year half typed');
  });

  it('takes an operation date up to a year either side of today, and not a day more', () => {
    const { first, last } = operationBounds(TODAY);
    for (const day of [first, last, TODAY]) assert.ok(check({ operationDay: day }).ok, day);
    for (const [edge, days] of [[first, -1], [last, 1]] as const) {
      const beyond = Temporal.PlainDate.from(edge).add({ days }).toString();
      assert.ok(!check({ operationDay: beyond }).ok, beyond);
    }
    assert.equal(Temporal.PlainDate.from(TODAY).until(last).days, RULES.operationMaxDaysAway);
  });
});
