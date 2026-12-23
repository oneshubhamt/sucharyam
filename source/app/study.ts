/** The study setup (RESEARCH §2): reading it, and the commands that save and remove it. There is one per person. */

import { MEASURE_IDS, measureOf, type OptionalLog } from '../../content/measures.ts';
import type { Command, ReadTx } from '../domain/store.ts';
import { STUDY_SETUP, type StudyReading, type StudySetup } from '../domain/study-setup.ts';
import { readOnly, removeOnly, saveOnly } from './only-one.ts';

/** The logs a setup can turn on, in the order `content/` declares them. */
export const OPTIONAL_LOGS: readonly OptionalLog[] = MEASURE_IDS.filter((id): id is OptionalLog => measureOf(id).optionalLog);

export const NO_STUDY: StudyReading = { setup: null, held: false };

export async function readStudy(tx: ReadTx): Promise<StudyReading> {
  const { entry, held } = await readOnly(tx, STUDY_SETUP);
  return { setup: entry, held };
}

/** Saves the setup; nothing is written if it is already so. */
export const saveStudySetup = (setup: StudySetup): Command<void> => ({ name: 'save study setup', run: async (tx) => saveOnly(tx, STUDY_SETUP, setup) });

/** Takes the setup away: this phone is not for the study. What was recorded stays. */
export const removeStudySetup = (): Command<void> => ({ name: 'remove study setup', run: async (tx) => removeOnly(tx, STUDY_SETUP) });
