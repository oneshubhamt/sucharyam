/** A study setup, and what a study's file holds, for tests: the study's code and nothing that says who the patient is. */

import { makeDeviceId } from '../../source/domain/device-id.ts';
import { stampRev } from '../../source/domain/envelope.ts';
import { EXERCISE_SESSION } from '../../source/domain/exercise-session.ts';
import { readKind } from '../../source/domain/kinds.ts';
import { readStudyExport, spanOf, type SessionEntry, type StudyExport } from '../../source/domain/study-export.ts';
import { STUDY_SETUP, type StudySetupEntry } from '../../source/domain/study-setup.ts';

const DEVICE = makeDeviceId({ type: 'android', browser: 'chrome' }, Temporal.Instant.from('2026-12-22T05:30:00Z'), '3f9c2b1e');

export function studySetup(fields: Readonly<Record<string, unknown>> = {}): StudySetupEntry {
  const read = readKind(STUDY_SETUP, {
    id: '0b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c0d',
    kind: 'study-setup',
    v: 1,
    at: '2026-12-22T05:30:00.000Z',
    rev: stampRev(null, DEVICE, 1),
    code: 'TKR-012',
    logs: [],
    ...fields,
  });
  if (read.status !== 'read') throw new Error(`Not a study setup: ${read.held.problem?.path ?? read.held.why}`);
  return read.entry;
}

const SESSION_IDS = ['1b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c01', '1b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c02', '1b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c03'];

/** One answer of a patient, as stored. */
export function sessionEntry(at: number, day: string, fields: Readonly<Record<string, unknown>> = {}): SessionEntry {
  const read = readKind(EXERCISE_SESSION, {
    id: SESSION_IDS[at],
    kind: 'session',
    v: 1,
    at: `${day}T05:30:00.000Z`,
    rev: stampRev(null, DEVICE, at + 2),
    day,
    occ: `heel-slide:${day}:any-time`,
    state: 'done',
    plan: { id: 'before-surgery', version: 1 },
    exercise: { id: 'heel-slide', version: 1 },
    ...fields,
  });
  if (read.status !== 'read') throw new Error(`Not a session: ${read.held.problem?.path ?? read.held.why}`);
  return read.entry;
}

/** What a study's file holds: two answers, on two days. */
export function studyExport({ sessions: given, ...fields }: Readonly<Record<string, unknown>> & { readonly sessions?: readonly SessionEntry[] } = {}): StudyExport {
  const sessions = given ?? [sessionEntry(0, '2026-12-22'), sessionEntry(1, '2026-12-23', { state: 'partly', did: { sets: 1 }, supervised: true })];
  const content = {
    code: 'TKR-012',
    phone: DEVICE,
    person: 'prof_3f9c2b1e7a604d1c8e5b2f90a1c3d4e6',
    number: 7,
    made: '2026-12-24T05:30:00.000Z',
    day: '2026-12-24',
    unread: 0,
    asked: [
      { plan: { id: 'before-surgery', version: 1 }, item: 'heel-slide', level: 1, slot: 'any-time', exercise: { id: 'heel-slide', version: 1 }, name: 'Heel slide', component: 'mobility', unit: 'reps', sets: 2, each: 10 },
    ],
    measures: [{ id: 'pain', unit: 'points', covers: 'day' }, { id: 'weekly-steps', unit: 'steps', covers: 'week' }],
    measurements: [],
    ...fields,
    sessions,
    ...spanOf(sessions),
  };
  const read = readStudyExport(content);
  if (read.status !== 'read') throw new Error(`Not a study's file: ${read.status}`);
  return read.value;
}
