/**
 * The presets, by id, in the order first run and settings offer them (PLAN §5). A test holds each
 * preset's own id equal to its key.
 */

import type { PresentationId } from '../../domain/choices.ts';
import type { StudyReading } from '../../domain/study-setup.ts';
import { EVERYTHING } from './everything.ts';
import { GYM } from './gym.ts';
import type { Preset } from './preset.ts';
import { FOR_STUDY, SIMPLE } from './simple.ts';

export const PRESETS: Readonly<Record<PresentationId, Preset>> = { gym: GYM, everything: EVERYTHING, simple: SIMPLE };

/** The order they are offered in: the friend's, the owner's, the mother's. */
export const PRESET_ORDER = ['gym', 'everything', 'simple'] as const satisfies readonly PresentationId[];

/** The presentation as this person has it: the preset, and what a study setup changes in Simple. */
export function presetFor(id: PresentationId, study: StudyReading): Preset {
  return id === 'simple' && study.setup !== null ? { ...SIMPLE, ...FOR_STUDY } : PRESETS[id];
}
