/**
 * The presets, by id, in the order first run and settings offer them (PLAN §5). A test holds each
 * preset's own id equal to its key.
 */

import type { PresentationId } from '../../domain/choices.ts';
import { EDITION } from '../../domain/edition.ts';
import type { StudyReading } from '../../domain/study-setup.ts';
import { EVERYTHING } from './everything.ts';
import { GYM } from './gym.ts';
import type { Preset } from './preset.ts';
import { FOR_STUDY, SIMPLE } from './simple.ts';

export const PRESETS: Readonly<Record<PresentationId, Preset>> = { gym: GYM, everything: EVERYTHING, simple: SIMPLE };

/**
 * The order they are offered in: the friend's, the owner's, the mother's. The study's app is for patients alone, so it has
 * only theirs, and asks nobody to choose.
 */
export const PRESET_ORDER: readonly PresentationId[] = EDITION.id === 'study' ? ['simple'] : ['gym', 'everything', 'simple'];

/** The presentation as this person has it: the preset, and what the study changes in Simple, on a phone set up for it and all through its own app. */
export function presetFor(id: PresentationId, study: StudyReading): Preset {
  return id === 'simple' && (EDITION.id === 'study' || study.setup !== null) ? { ...SIMPLE, ...FOR_STUDY } : PRESETS[id];
}
