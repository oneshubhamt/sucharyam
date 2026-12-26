/**
 * What start-up found, in plain words (DATA §2), when it is not a person's app to show: a browser that
 * lacks something the app needs, several people and none chosen, data the browser removed, data that
 * cannot be opened, or settings that cannot be read. Each says what happened and what can be done.
 */

import { BROWSER_FEATURES, type BrowserFeatureId } from '../../contracts/browser-features.ts';
import type { StopReason } from '../app/start-up.ts';
import type { ProfileEntry } from '../domain/profile.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import { button, el, heading } from './kit/dom.ts';
import { card } from './kit/surfaces.ts';
import type { TextKey, WordList } from './kit/words/words.ts';

const STOPPED: { readonly [K in StopReason]: TextKey } = {
  damaged: 'start.stopped.damaged',
  'no-key': 'start.stopped.no-key',
  'old-layout': 'start.stopped.old-layout',
  blocked: 'start.stopped.blocked',
  unavailable: 'start.stopped.unavailable',
  missing: 'start.stopped.missing',
};

function show(container: HTMLElement, screen: string, words: WordList, title: TextKey, children: readonly Node[]): void {
  const main = el('main', { id: 'screen', 'data-screen': screen }, [heading(words[title]), ...children]);
  container.classList.remove('with-tabs');
  container.replaceChildren(main);
  document.title = words['app.name'];
}

function line(text: string): HTMLParagraphElement {
  return el('p', {}, [text]);
}

/** The start-up capability check found features missing (BUILD §2). */
export function showUnsupported(container: HTMLElement, words: WordList, missing: readonly BrowserFeatureId[]): void {
  const names = missing.map((id) => BROWSER_FEATURES[id]).join(', ');
  show(container, 'unsupported', words, 'unsupported.title', [line(words['unsupported.missing'](names)), line(words['unsupported.update'])]);
}

/** Several people on this device and none chosen: the person picks who is using it, from their names in order. */
export function showChoose(container: HTMLElement, words: WordList, profiles: readonly ProfileEntry[], choose: (id: ProfileId) => void): void {
  show(container, 'choose', words, 'start.choose', [
    el(
      'div',
      { class: 'big-choices' },
      [...profiles].sort((a, b) => a.name.localeCompare(b.name)).map((profile) =>
        button({ class: 'button big', 'data-profile': profile.id }, [profile.name], () => {
          choose(profile.id);
        }),
      ),
    ),
  ]);
}

/** The ways on where a person's data is gone or will not open. */
export interface WaysOn {
  readonly startAgain: () => void;
  /** Bringing back a saved copy, where this copy of the app has them. */
  readonly copy: HTMLElement | null;
}

const copyCard = (words: WordList, copy: HTMLElement | null): readonly HTMLElement[] =>
  copy === null ? [] : [card('copy-bring', words['copy.bring'], [line(words['start.copy.line']), copy])];

/** The browser removed data that existed here. */
export function showCleared(container: HTMLElement, words: WordList, { startAgain, copy }: WaysOn): void {
  show(container, 'cleared', words, 'start.cleared', [
    line(words['start.cleared.line']),
    ...copyCard(words, copy),
    button({ class: copy === null ? 'button primary' : 'button secondary', id: 'start-again' }, [words['start.again']], startAgain),
  ]);
}

/** A database could not be opened; nothing was changed. `on` is there where it will not open however often it is tried. */
export function showStopped(container: HTMLElement, words: WordList, reason: StopReason, retry: () => void, on: WaysOn | null): void {
  show(container, 'stopped', words, 'start.stopped', [
    line(words[STOPPED[reason]]),
    button({ class: 'button primary', id: 'retry' }, [words['start.retry']], retry),
    ...(on === null ? [] : [...copyCard(words, on.copy), line(words['start.again.line']), button({ class: 'button quiet', id: 'start-again' }, [words['start.again']], on.startAgain)]),
  ]);
}

/** Bringing back a saved copy on a phone that has nothing yet. */
export function showBringBack(container: HTMLElement, words: WordList, copy: HTMLElement, back: () => void): void {
  show(container, 'bring-back', words, 'copy.bring', [copy]);
  container.querySelector('main')?.prepend(button({ class: 'back', id: 'bring-back-back' }, [words['firstRun.back']], back));
}

/** Start-up itself failed. */
export function showError(container: HTMLElement, words: WordList, retry: () => void): void {
  show(container, 'error', words, 'start.error', [button({ class: 'button primary', id: 'retry' }, [words['start.retry']], retry)]);
}

/** The person's settings are held (a newer version wrote them) or incomplete: nothing is guessed. */
export function showSettingsProblem(container: HTMLElement, words: WordList, held: boolean): void {
  show(container, held ? 'settings-held' : 'settings-incomplete', words, held ? 'start.held' : 'start.incomplete', []);
}
