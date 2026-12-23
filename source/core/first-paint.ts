/**
 * How the page looks: before anyone is known, and once their settings are read (BUILD §2, DATA §2).
 */

import { LANGUAGES, type Language, type PresentationId, type Theme } from '../domain/choices.ts';
import type { SettingValues } from '../domain/settings.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import { RULES } from './rules.ts';

export interface FirstPaint {
  readonly lang: Language;
  readonly theme: Theme;
  readonly scale: number;
  /** `null` until someone has chosen a presentation (first run). */
  readonly presentation: PresentationId | null;
  /** Whose data is open, once the device's database has said so. */
  readonly profileScope: ProfileId | null;
}

/**
 * Before anyone is known: the first of the device's languages (`preferred`, as `navigator.languages` gives them)
 * that the app speaks, or English; the device's theme; the base size.
 */
export function firstRunPaint(preferred: readonly string[]): FirstPaint {
  const spoken = preferred.map((tag) => LANGUAGES.find((lang) => tag.toLowerCase().split('-')[0] === lang)).find((lang) => lang !== undefined);
  return { lang: spoken ?? 'en', theme: 'auto', scale: RULES.textScaleMin, presentation: null, profileScope: null };
}

/** Keeps a scale within the rules' bounds; anything that is not a finite number becomes the base size. */
export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return RULES.textScaleMin;
  return Math.min(RULES.textScaleMax, Math.max(RULES.textScaleMin, scale));
}

/** The page as the person's settings say it should look, and whose it is. */
export function paintFromSettings(settings: SettingValues, profile: ProfileId): FirstPaint {
  return {
    lang: settings.lang,
    theme: settings.theme,
    scale: clampScale(settings.scale),
    presentation: settings.presentation,
    profileScope: profile,
  };
}

/**
 * The text size one step smaller (`-1`) or larger (`1`) than `scale`, on the rules' steps
 * (`RULES.textScaleStep`) and within their bounds. A size between steps moves to the next step.
 */
export function stepScale(scale: number, direction: -1 | 1): number {
  const step = RULES.textScaleStep;
  const from = clampScale(scale) / step;
  const next = (direction === 1 ? Math.floor(from + 1e-9) + 1 : Math.ceil(from - 1e-9) - 1) * step;
  return clampScale(next);
}
