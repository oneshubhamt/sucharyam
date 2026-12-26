/**
 * The study's three kinds (DATA §1; RESEARCH §2–3): what each takes and refuses, by field; that a code
 * cannot be a name, a phone number or a hospital number; and that a measure a newer version declares is
 * read without a change of format.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MEASURE_IDS, measureOf } from '../../content/measures.ts';
import { EXERCISE_SESSION } from './exercise-session.ts';
import { readKind, type AnyKind } from './kinds.ts';
import { isMeasureId, isSite, MEASUREMENT } from './measurement.ts';
import { isStudyCode, STUDY_SETUP } from './study-setup.ts';

const WHEN = { at: '2026-12-22T05:30:00.000Z', day: '2026-12-22' } as const;

/** The path of the field a kind refuses in `content`, or `null` if it takes it. */
function refused(kind: AnyKind, content: Readonly<Record<string, unknown>>): string | null {
  const decoded = kind.content.decode(content, '');
  return decoded.ok ? null : decoded.problem.path;
}

describe('a study code', () => {
  it('is a few capitals and a number, in parts joined by hyphens', () => {
    for (const code of ['TKR-012', 'P7', 'MARY-1', 'SHR-26-041', 'A1B2C3']) assert.ok(isStudyCode(code), code);
  });

  it('is never one that a spreadsheet would take for a number or a date', () => {
    for (const code of ['042', '1E5', '1-2', '26-041', 'DEC-12', '12-MAY', 'JAN2026', 'MARCH-1']) assert.ok(!isStudyCode(code), code);
  });

  it('is never a name, a phone number, a hospital number, or anything untidy', () => {
    for (const code of ['SUNITA', 'Sunita Rao', '9845012345', '+91 98450 12345', '1234567', 'KMC-1234567', '', 'TKR 012', 'tkr-012', 'TKR--012', '-012', 'TKR-012-', 'टीकेआर-१२', 'LONGPREFIX-12', 'TKR-012\n']) {
      assert.ok(!isStudyCode(code), code);
    }
  });
});

describe('the study setup', () => {
  it('takes a code, an operation date if there is one, and the logs that are on', () => {
    assert.equal(refused(STUDY_SETUP, { code: 'TKR-012', logs: [] }), null);
    assert.equal(refused(STUDY_SETUP, { code: 'TKR-012', operationDay: '2027-02-10', logs: ['weekly-steps'] }), null);
  });

  it('refuses a missing code, a date that is none, and any field more, such as a name', () => {
    assert.equal(refused(STUDY_SETUP, { logs: [] }), 'code');
    assert.equal(refused(STUDY_SETUP, { code: 'TKR-012', operationDay: '2027-02-30', logs: [] }), 'operationDay');
    assert.equal(refused(STUDY_SETUP, { code: 'TKR-012', logs: ['Weekly steps'] }), 'logs[0]');
    assert.equal(refused(STUDY_SETUP, { code: 'TKR-012', logs: [], name: 'Sunita' }), 'name');
  });
});

describe('a session', () => {
  const occ = 'sit-to-stand:2026-12-22:morning';
  const SHOWN = { ...WHEN, plan: { id: 'before-surgery', version: 1 }, exercise: { id: 'sit-to-stand', version: 2 } } as const;

  it('is done, partly or not today, supervised or not, with or without the pain face', () => {
    for (const state of ['done', 'partly', 'not-today']) assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state }), null, state);
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', supervised: true, pain: 2 }), null);
  });

  it('is never missed, never supervised: false (missing is stored as missing), and always keeps an occurrence', () => {
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'missed' }), 'state');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', supervised: false }), 'supervised');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', pain: 3 }), 'pain');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, state: 'done' }), 'occ');
  });

  it('always names the versions of the plan and the exercise that were shown', () => {
    const { plan, exercise } = SHOWN;
    assert.equal(refused(EXERCISE_SESSION, { ...WHEN, occ, state: 'done', exercise }), 'plan');
    assert.equal(refused(EXERCISE_SESSION, { ...WHEN, occ, state: 'done', plan }), 'exercise');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', exercise: { id: 'sit-to-stand' } }), 'exercise.version');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', exercise: { id: 'Sit to stand', version: 1 } }), 'exercise.id');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'done', plan: { id: 'before-surgery', version: 0 } }), 'plan.version');
  });

  it('says how much was done only when that was said: the sets, and what each held if known', () => {
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'partly', did: { sets: 2 } }), null);
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'partly', did: { sets: 2, each: 8 } }), null);
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'partly', did: { each: 8 } }), 'did.sets');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'partly', did: { sets: 0 } }), 'did.sets');
    assert.equal(refused(EXERCISE_SESSION, { ...SHOWN, occ, state: 'partly', did: { sets: 2, each: 7.5 } }), 'did.each');
  });
});

describe('a measurement', () => {
  it('has one shape for every measure, with a place on the body where the measure has one', () => {
    assert.equal(refused(MEASUREMENT, { ...WHEN, measure: 'weekly-steps', value: 21500, how: 'entered' }), null);
    assert.equal(refused(MEASUREMENT, { ...WHEN, measure: 'knee-flexion', value: 112.5, site: 'knee:left', how: 'device' }), null);
    assert.equal(refused(MEASUREMENT, { ...WHEN, measure: 'weekly-steps', value: Number.NaN, how: 'entered' }), 'value');
    assert.equal(refused(MEASUREMENT, { ...WHEN, measure: 'weekly-steps', value: 1, how: 'guessed' }), 'how');
    assert.equal(refused(MEASUREMENT, { ...WHEN, measure: 'weekly-steps', value: 1, site: 'left knee', how: 'entered' }), 'site');
  });

  it('is read even for a measure this version does not declare: another log needs no new format', () => {
    const entry = { id: '0b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c0d', kind: 'measurement', v: 1, rev: { inst_android_chrome_mj8w2k1c_3f9c2b1e: 1 }, ...WHEN, measure: 'some-later-measure', value: 3, how: 'questionnaire' };
    const read = readKind(MEASUREMENT, entry);
    assert.ok(read.status === 'read');
    assert.deepEqual(read.entry, entry);
  });

  it('names a side only as left or right', () => {
    assert.ok(isSite('knee') && isSite('knee:right') && isSite('vastus-medialis:left'));
    assert.ok(!isSite('knee:both') && !isSite(':left') && !isSite('Knee'));
  });
});

describe('content/measures.ts', () => {
  it('declares each measure under an id that can be stored, with bounds in order and a source', () => {
    assert.ok(MEASURE_IDS.includes('weekly-steps'));
    for (const id of MEASURE_IDS) {
      const measure = measureOf(id);
      assert.ok(isMeasureId(id), id);
      assert.ok(measure.min < measure.max, id);
      assert.ok(measure.source.length > 20, id);
    }
  });
});
