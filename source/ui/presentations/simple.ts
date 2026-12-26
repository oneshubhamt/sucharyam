/**
 * Simple · सरल, for the owner's mother and the owner's sister's patients (PLAN §6): one scrolling day of
 * big cards, the strip of the day above them, very large text, no tab bar, no numbers, no settings in
 * sight. Settings sit behind the For family door at the very bottom. Every word it shows is a `simple.`
 * label, held to the word limit. Cheer is Lively; confetti only when the whole day is kept (DECISIONS,
 * 1 Dec 2026).
 *
 * For the study, four things differ (RESEARCH §2, `FOR_STUDY`). They follow from the study setup and from which app this
 * is, so nothing more is stored (rule 5).
 */

import { RULES } from '../../core/rules.ts';
import type { Preset } from './preset.ts';

export const SIMPLE: Preset = {
  id: 'simple',
  name: 'presentation.simple',
  line: 'presentation.simple.line',
  icon: 'simple',
  scale: RULES.simpleScale,
  places: [],
  labels: {},
  door: 'simple.family',
  todayHeading: 'simple.today',
  today: ['day-strip', 'day-cards'],
  numbers: 'none',
  cheer: 'lively',
  input: { stepper: false, quickLog: false, voice: false },
};

/** What the study changes: the doses are shown, celebration is calm, and the door names who it is for. */
export const FOR_STUDY = {
  numbers: 'simple',
  cheer: 'gentle',
  door: 'simple.study-door',
  files: 'files.study',
} as const satisfies Partial<Preset>;
