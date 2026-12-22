/** A study setup as stored, for tests: the study's code and nothing that says who the patient is. */

import { makeDeviceId } from '../../source/domain/device-id.ts';
import { stampRev } from '../../source/domain/envelope.ts';
import { readKind } from '../../source/domain/kinds.ts';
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
