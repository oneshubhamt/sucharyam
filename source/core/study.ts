/**
 * Checking a study setup as it was typed (RESEARCH §2), before a command writes it. What is wrong is said
 * per field, so the screen can put it beside the field.
 */

import { isStudyCode, type StudySetup } from '../domain/study-setup.ts';
import { isIsoDay, type IsoDay } from '../domain/time.ts';
import { daysBetween } from './day.ts';
import { RULES } from './rules.ts';

/** The setup as typed: free text, and an empty operation date for none. */
export interface StudyDraft {
  readonly code: string;
  readonly operationDay: string;
  readonly logs: readonly string[];
}

export type StudyField = 'code' | 'operationDay';

export type StudyCheck =
  | { readonly ok: true; readonly setup: StudySetup }
  | { readonly ok: false; readonly wrong: readonly StudyField[] };

/** A code as the study writes it: capitals, whatever dash or space was typed between its parts. */
export function tidyCode(typed: string): string {
  return typed
    .normalize('NFKC')
    .trim()
    .toUpperCase()
    .replace(/[\s\u2010-\u2015-]+/gu, '-');
}

/** The first and last operation dates accepted, seen from `today`. */
export function operationBounds(today: IsoDay): { readonly first: string; readonly last: string } {
  const day = Temporal.PlainDate.from(today);
  const days = RULES.operationMaxDaysAway;
  return { first: day.subtract({ days }).toString(), last: day.add({ days }).toString() };
}

export function checkStudyDraft(draft: StudyDraft, today: IsoDay): StudyCheck {
  const wrong: StudyField[] = [];
  const code = tidyCode(draft.code);
  if (!isStudyCode(code)) wrong.push('code');
  const { operationDay } = draft;
  const dated = isIsoDay(operationDay) && Math.abs(daysBetween(today, operationDay)) <= RULES.operationMaxDaysAway;
  if (operationDay !== '' && !dated) wrong.push('operationDay');
  if (wrong.length > 0 || !isStudyCode(code)) return { ok: false, wrong };
  const logs = [...new Set(draft.logs)].sort();
  return { ok: true, setup: isIsoDay(operationDay) ? { code, operationDay, logs } : { code, logs } };
}
