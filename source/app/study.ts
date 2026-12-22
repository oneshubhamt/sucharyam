/**
 * The study setup (RESEARCH §2): reading it, and the commands that save and remove it. There is one per
 * person; if two devices each made one, the later is the one that holds.
 */

import { MEASURE_IDS, measureOf, type MeasureId } from '../../content/measures.ts';
import { canonicalJson } from '../domain/kinds.ts';
import { StorageRefused, type Command, type ReadTx } from '../domain/store.ts';
import { STUDY_SETUP, type StudyReading, type StudySetup } from '../domain/study-setup.ts';

/** The logs a setup can turn on, in the order `content/` declares them. */
export const OPTIONAL_LOGS: readonly MeasureId[] = MEASURE_IDS.filter((id) => measureOf(id).optionalLog);

export const NO_STUDY: StudyReading = { setup: null, held: false };

export async function readStudy(tx: ReadTx): Promise<StudyReading> {
  const listing = await tx.list(STUDY_SETUP);
  const [latest] = [...listing.entries].sort((a, b) => (a.at === b.at ? (a.id < b.id ? 1 : -1) : a.at < b.at ? 1 : -1));
  return { setup: latest ?? null, held: listing.held > 0 };
}

/** Refuses to decide over a setup this version cannot read (data rules 1 and 4). */
async function readable(tx: ReadTx): Promise<StudyReading> {
  const reading = await readStudy(tx);
  if (reading.held) throw new StorageRefused('held', 'The study setup is in a format this version cannot read.');
  return reading;
}

function contentOf(setup: StudySetup): StudySetup {
  const { code, operationDay, logs } = setup;
  return operationDay === undefined ? { code, logs } : { code, operationDay, logs };
}

/** Saves the setup; nothing is written if it is already so. */
export function saveStudySetup(setup: StudySetup): Command<void> {
  return {
    name: 'save study setup',
    run: async (tx) => {
      const { setup: seen } = await readable(tx);
      if (seen === null) {
        tx.create(STUDY_SETUP, setup);
      } else if (canonicalJson(contentOf(seen)) !== canonicalJson(contentOf(setup))) {
        await tx.replace(STUDY_SETUP, seen, setup);
      }
    },
  };
}

/** Takes the setup away: this phone is not for the study. What was recorded stays. */
export function removeStudySetup(): Command<void> {
  return {
    name: 'remove study setup',
    run: async (tx) => {
      await readable(tx);
      for (const entry of (await tx.list(STUDY_SETUP)).entries) await tx.remove(STUDY_SETUP, entry);
    },
  };
}
