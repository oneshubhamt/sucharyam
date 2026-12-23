/**
 * Whether light or dark was chosen, kept as one word in localStorage so that the page opens in it without a
 * flash (DATA §2; owner, 23 Dec 2026). The page can read nothing else before its first paint. It is there only
 * for whoever chose one: a page that follows the device needs no telling.
 *
 * It is never the truth. The early boot script alone reads it; the app writes it from the person's settings.
 */

import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import type { Theme } from '../domain/choices.ts';
import type { LocalStore } from './environment.ts';

type ChosenTheme = Exclude<Theme, 'auto'>;

/** The word, or `null` if there is none, it is another, or storage cannot be read. */
export function readStartupTheme(): ChosenTheme | null {
  try {
    const word = localStorage.getItem(LOCAL_STORAGE_KEYS.theme);
    return word === 'light' || word === 'dark' ? word : null;
  } catch {
    return null;
  }
}

/** Keeps the word, or takes it away for `auto`. Storage that cannot be written is no error: the cost is a flash. */
export function keepStartupTheme(theme: Theme, store: LocalStore | null): void {
  try {
    if (theme === 'auto') store?.removeItem(LOCAL_STORAGE_KEYS.theme);
    else store?.setItem(LOCAL_STORAGE_KEYS.theme, theme);
  } catch {
    // Blocked or full.
  }
}
