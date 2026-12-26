/** What the phone's calendar was given (PLAN §11), so that the app can say when it is no longer right. */

import type { SlotId } from '../domain/plan.ts';
import { REMINDERS, type Ring } from '../domain/reminders.ts';
import type { Command, ReadTx } from '../domain/store.ts';
import { readOnly, saveOnly } from './only-one.ts';

/** A saved copy brought back on another phone holds what the old one's calendar was given: this one's has nothing yet. */
export async function readReminders(tx: ReadTx): Promise<readonly Ring[]> {
  const { entry } = await readOnly(tx, REMINDERS);
  return entry?.rev[tx.device] === undefined ? [] : entry.rings;
}

/** Notes that these were handed to the calendar, each in place of an earlier one for its slot, and that those of `gone` were deleted there. */
export const noteReminders = (rings: readonly Ring[], gone: readonly SlotId[] = []): Command<void> => ({
  name: 'note reminders',
  run: async (tx) => {
    const others = (await readReminders(tx)).filter(({ slot }) => !gone.includes(slot) && !rings.some((ring) => ring.slot === slot));
    await saveOnly(tx, REMINDERS, { rings: [...others, ...rings] });
  },
});
