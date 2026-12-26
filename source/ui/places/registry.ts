/**
 * Every screen, registered once (PLAN §5): its name, its tab icon, the data it needs, and how to load it.
 * Presentations name screens by id; each screen's code is its own chunk, fetched the first time it is
 * opened (BUILD §2), so a presentation never loads the screens it does not show.
 */

import { isOneOf } from '../../domain/choices.ts';
import { PLACE_IDS, type SectionId } from '../../domain/presentation.ts';
import type { IconName } from '../kit/icons.ts';
import type { ScreenId } from '../kit/routes.ts';
import type { TextKey } from '../kit/words/words.ts';
import type { Preset } from '../presentations/preset.ts';
import type { Screen, StoreNeed } from './screen.ts';
import { SECTIONS } from './sections.ts';

export interface ScreenEntry {
  readonly label: TextKey;
  readonly icon: IconName;
  readonly needs: readonly StoreNeed[];
  readonly load: () => Promise<Screen>;
}

export const SCREENS: { readonly [K in ScreenId]: ScreenEntry } = {
  today: {
    label: 'place.today',
    icon: 'today',
    // Today needs what its sections need (`needsOf`).
    needs: ['settings'],
    load: async () => (await import('./today.ts')).today,
  },
  food: {
    label: 'place.food',
    icon: 'food',
    needs: ['records', 'facts'],
    load: async () => (await import('./food.ts')).food,
  },
  training: {
    label: 'place.training',
    icon: 'training',
    needs: ['records', 'facts'],
    load: async () => (await import('./training.ts')).training,
  },
  body: {
    label: 'place.body',
    icon: 'body',
    needs: ['facts'],
    load: async () => (await import('./body.ts')).body,
  },
  more: {
    label: 'place.more',
    icon: 'more',
    needs: [],
    load: async () => (await import('./more.ts')).more,
  },
  settings: {
    label: 'settings.title',
    icon: 'settings',
    // The records, for the study code beside "set up for someone else".
    needs: ['settings', 'records'],
    load: async () => (await import('./settings.ts')).settings,
  },
  day: {
    label: 'simple.day-strip',
    icon: 'today',
    needs: ['settings', 'records', 'facts'],
    load: async () => (await import('./day.ts')).day,
  },
  level: {
    label: 'simple.level.title',
    icon: 'today',
    needs: ['settings', 'records'],
    load: async () => (await import('./level.ts')).level,
  },
  teaching: {
    label: 'simple.teaching.title',
    icon: 'info',
    needs: ['settings', 'records'],
    load: async () => (await import('./teaching.ts')).teaching,
  },
  lesson: {
    label: 'simple.teaching.title',
    icon: 'info',
    needs: ['settings', 'records'],
    load: async () => (await import('./lesson.ts')).lesson,
  },
  family: {
    // The presentation's own name for its door, where it has one (`labelOf`).
    label: 'simple.family',
    icon: 'settings',
    needs: ['records'],
    load: async () => (await import('./family.ts')).family,
  },
  setup: {
    label: 'setup.title',
    icon: 'settings',
    needs: ['records'],
    load: async () => (await import('./setup.ts')).setup,
  },
  files: {
    // On a phone set up for a study, the study's own (`labelOf`).
    label: 'files.copy',
    icon: 'settings',
    // The study's setup, which says which file it is.
    needs: ['records'],
    load: async () => (await import('./files.ts')).files,
  },
  library: {
    label: 'library.title',
    icon: 'training',
    needs: ['settings'],
    load: async () => (await import('./library.ts')).library,
  },
  exercise: {
    label: 'library.title',
    icon: 'training',
    needs: ['settings'],
    load: async () => (await import('./exercise.ts')).exercise,
  },
};

/** What a screen needs: its own needs, and for Today those of the sections the presentation shows. */
export function needsOf(screen: ScreenId, today: readonly SectionId[]): readonly StoreNeed[] {
  const needs = new Set<StoreNeed>(SCREENS[screen].needs);
  if (screen === 'today') for (const section of today) for (const need of SECTIONS[section].needs) needs.add(need);
  return [...needs];
}

/** A screen's name in a presentation: the preset's own name for it, else the screen's. */
export function labelOf(screen: ScreenId, preset: Preset): TextKey {
  if (screen === 'family') return preset.door ?? SCREENS.family.label;
  if (screen === 'files') return preset.files ?? SCREENS.files.label;
  return (isOneOf(PLACE_IDS, screen) ? preset.labels[screen] : undefined) ?? SCREENS[screen].label;
}
