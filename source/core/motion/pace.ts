/**
 * How the figure is drawn on this phone (owner, 24 Dec 2026): in full until the phone is seen to be slow at it, then
 * softer, and as still pictures only where even that would come in jerks.
 */

import { RULES } from '../rules.ts';

export type Pace = 'full' | 'softer' | 'still';

/**
 * The pace to go on at, given the seconds between the pictures drawn so far at this one; `null` until enough of them
 * were seen. The first are passed over, while the phone still has the screen itself to do.
 */
export function paceAfter(pace: Pace, gaps: readonly number[]): Pace | null {
  let since = 0;
  const seen = gaps.filter((gap) => {
    since += gap;
    return since > RULES.paceSkipSeconds;
  });
  if (since < RULES.paceSkipSeconds + RULES.paceWatchSeconds) return null;
  // The middle one: a single long wait says nothing of the rest.
  const middle = seen.sort((a, b) => a - b)[seen.length >> 1] ?? 0;
  if (pace === 'softer' && middle > 1 / RULES.stillBelowPictures) return 'still';
  return pace === 'full' && middle > 1 / RULES.softerBelowPictures ? 'softer' : pace;
}
