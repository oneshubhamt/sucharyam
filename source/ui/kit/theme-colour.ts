/**
 * The colour of the browser's own bar around the app (the status bar of the installed app). The page
 * carries one for a light device and one for a dark device (`tools/build-app.ts`); someone who chose
 * light or dark for themselves gets that one whatever the device says.
 */

import type { Theme } from '../../domain/choices.ts';
import { DARK, LIGHT } from './tokens.ts';

export function applyThemeColour(theme: Theme): void {
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const dark = theme === 'auto' ? meta.media.includes('dark') : theme === 'dark';
    meta.content = (dark ? DARK : LIGHT).canvas;
  }
}
