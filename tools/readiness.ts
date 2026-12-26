/**
 * What still stands between a copy of the app and its people (owner, 26 Dec 2026): `npm run stage` says it each time.
 * It stops nothing. The owner asks before a patient is given the app, and this is the part of the answer that the
 * repository knows; the rest, such as tries on real phones, is in docs/LEDGER.md.
 */

import { RELEASE_CONFIG, type HostingTarget } from '../release.config.ts';
import { exerciseOf, latestPlans } from '../source/app/library.ts';
import type { Exercise } from '../source/domain/exercise.ts';
import type { Plan } from '../source/domain/plan.ts';
import { currentLines, readLedger, REVIEWED_LANGUAGES, unreviewed } from './word-review.ts';

/** What nobody has checked or written yet in the plans that can be given. */
export function planGaps(plans: readonly Plan[], find: (id: string, version: number) => Exercise | undefined): readonly string[] {
  const shown = plans.flatMap(({ levels }) => levels.flat()).map(({ exercise: { id, version } }) => ({ id, checked: find(id, version)?.checked ?? null }));
  const unchecked = [...new Set(shown.filter(({ checked }) => checked === null).map(({ id }) => id))];
  return [
    ...(unchecked.length === 0 ? [] : [`${String(unchecked.length)} exercises no physiotherapist has checked: ${unchecked.join(', ')}.`]),
    ...plans.flatMap(({ id, teaching }) => {
      const empty = teaching.filter(({ text }) => text === null);
      return empty.length === 0 ? [] : [`${String(empty.length)} pages about the operation not written in the plan ${id}: ${empty.map((page) => page.id).join(', ')}.`];
    }),
    ...plans.filter(({ badPain }) => badPain.words === null).map(({ id }) => `No words for bad pain in the plan ${id}.`),
  ];
}

export function notReady(target: HostingTarget): readonly string[] {
  const ledger = readLedger();
  const keys = RELEASE_CONFIG.editions[target].studyKeys.length;
  return [
    ...planGaps(latestPlans(), exerciseOf),
    ...REVIEWED_LANGUAGES.flatMap((lang) => {
      const left = unreviewed(currentLines(lang), ledger[lang], 'reader').length;
      return left === 0 ? [] : [`${String(left)} ${lang} lines no native reader has read.`];
    }),
    ...(target === 'study' && keys < 2 ? [keys === 0 ? "No key: the study's file cannot be made." : "Only one key: if it is lost, so are the study's files."] : []),
  ];
}
