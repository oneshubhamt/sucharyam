/**
 * The one calm line that says a new version is ready (BUILD §2), with a button that moves to it. The
 * person may go on as they are: closing the app and opening it again moves to the new version too.
 */

import type { Updates } from '../app/updates.ts';
import { el } from './kit/dom.ts';
import { line } from './kit/surfaces.ts';
import type { WordList } from './kit/words/words.ts';

type Report = (where: string, error: unknown) => void;

export interface UpdateLineActions {
  /** Draws the line again once Update is pressed, so the tap is answered at once. */
  readonly onPress: () => void;
  /** Closes the line; without it, the line cannot be closed. */
  readonly onClose?: () => void;
}

/** The line, or `null` while there is no new version. */
export function updateLine(words: WordList, updates: Updates, report: Report, actions: UpdateLineActions): HTMLParagraphElement | null {
  if (!updates.ready) return null;
  const { onPress, onClose } = actions;
  const shown = updates.applying
    ? line(words['notice.updating'], 'info')
    : line(words['notice.update'], 'info', onClose === undefined ? undefined : { label: words['notice.close'], onClose }, {
        label: words['notice.update.apply'],
        id: 'update',
        onAct: () => {
          updates.apply().catch((error: unknown) => {
            report('update', error);
          });
          onPress();
        },
      });
  shown.dataset['notice'] = 'notice.update';
  return shown;
}

/** Puts the line above a screen that is not the person's app (`start-screens.ts`), in place of any there. */
export function showUpdateLine(container: HTMLElement, words: WordList, updates: Updates, report: Report): void {
  container.querySelector('.notices')?.remove();
  const again = (): void => {
    showUpdateLine(container, words, updates, report);
  };
  const shown = updateLine(words, updates, report, { onPress: again });
  if (shown !== null) container.prepend(el('div', { class: 'notices' }, [shown]));
}
