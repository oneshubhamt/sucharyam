/**
 * Commands: the one way anything is written (BUILD §1, rule 2). Each reads, decides and writes in one
 * transaction through the data layer's write path. Package 1.2 has the commands its own data needs:
 * the settings; package 1.3 adds moving a person to another presentation. The commands for records and
 * facts arrive with their kinds.
 */

import { clampScale, stepScale } from '../core/first-paint.ts';
import { RULES } from '../core/rules.ts';
import type { PresentationId } from '../domain/choices.ts';
import type { SettingKey, SettingValues } from '../domain/settings.ts';
import type { Command } from '../domain/store.ts';

/** Sets a setting to `value`, deciding from the setting as it is stored now; nothing is written if it is already that. */
export function setSetting<K extends SettingKey>(key: K, value: SettingValues[K]): Command<void> {
  return {
    name: `set ${key}`,
    run: async (tx) => {
      const seen = await tx.setting(key);
      await tx.setSetting(key, value, seen);
    },
  };
}

/**
 * Moves the text and touch size one step up or down from the size as it is stored now, within the rules'
 * bounds (`RULES.textScaleMin`–`textScaleMax`), so every tap counts however fast they come.
 */
export function changeScale(direction: -1 | 1): Command<void> {
  return {
    name: 'change scale',
    run: async (tx) => {
      const seen = await tx.setting('scale');
      await tx.setSetting('scale', stepScale(seen?.value ?? RULES.textScaleMin, direction), seen);
    },
  };
}

/**
 * Moves the person to another presentation and gives them its text size (`scale`), in one transaction,
 * so one undo puts both back. Nothing is written for a setting already at its value.
 */
export function choosePresentation(presentation: PresentationId, scale: number): Command<void> {
  return {
    name: 'choose presentation',
    run: async (tx) => {
      const seenPresentation = await tx.setting('presentation');
      const seenScale = await tx.setting('scale');
      await tx.setSetting('presentation', presentation, seenPresentation);
      await tx.setSetting('scale', clampScale(scale), seenScale);
    },
  };
}
