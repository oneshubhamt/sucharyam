/**
 * Puts the page's look onto its root element, and says how it looks before anyone is known.
 *
 * The root element carries: `lang`, `data-theme`, `data-presentation` and `data-profile-scope` (both absent
 * until someone is known) and the `--scale` custom property. Before the app runs only `data-theme` may have been
 * set, by the early boot script.
 */

import { THEMES, isOneOf } from '../../domain/choices.ts';
import { firstRunPaint, type FirstPaint } from '../../core/first-paint.ts';

const SCALE_PROPERTY = '--scale';

export function applyFirstPaint(root: HTMLElement, paint: FirstPaint): void {
  root.lang = paint.lang;
  root.dataset['theme'] = paint.theme;
  root.style.setProperty(SCALE_PROPERTY, String(paint.scale));
  if (paint.presentation === null) root.removeAttribute('data-presentation');
  else root.dataset['presentation'] = paint.presentation;
  if (paint.profileScope === null) root.removeAttribute('data-profile-scope');
  else root.dataset['profileScope'] = paint.profileScope;
}

/** The look before anyone is known: the device's language, and light or dark as the boot script left it. */
export function readFirstPaint(root: HTMLElement): FirstPaint {
  const theme = root.dataset['theme'];
  const paint = firstRunPaint(navigator.languages);
  return isOneOf(THEMES, theme) ? { ...paint, theme } : paint;
}
