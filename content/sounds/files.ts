/**
 * The sounds of the exercises' steps (PLAN §10), by the key of their words (`core/sounds.ts`). Written by `npm run sounds`.
 * Only the app's bundler can read these imports, if there are any.
 */

import type { Language } from '../../source/domain/choices.ts';

export const SOUND_FILES: Readonly<Record<Language, Readonly<Record<string, string>>>> = {
  en: {},
  hi: {},
  kn: {},
};
