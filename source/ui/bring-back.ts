/**
 * Bringing back a saved copy (PLAN §14), wherever it is offered: in the settings, at the first run, and where the data here
 * is gone or will not open. It asks for the file, then its code, then shows whose it is and since when before anything is
 * put back. What is wrong is said at the step it belongs to, and nothing here changes before the last.
 *
 * It draws itself in one element that its screen keeps, so that drawing the screen again never loses what was typed.
 */

import type { BringBack as Way } from '../app/bring-back.ts';
import type { Language } from '../domain/choices.ts';
import { typedCode } from '../domain/copy-code.ts';
import type { Unread } from '../domain/file-outline.ts';
import { nameIn, type SavedPerson } from '../domain/saved-person.ts';
import type { LockedCopy } from '../domain/store.ts';
import { action, field } from './kit/controls.ts';
import { el } from './kit/dom.ts';
import { momentText } from './kit/locale.ts';
import { textIn } from './kit/share.ts';
import { line, list, row } from './kit/surfaces.ts';
import type { TextKey, WordList } from './kit/words/words.ts';

export interface BringBackView {
  readonly words: WordList;
  readonly lang: Language;
  readonly way: Way;
  /** Whether there is something here whose place it takes. */
  readonly replaces: boolean;
  readonly report: (where: string, error: unknown) => void;
}

const UNREAD: { readonly [K in Unread]: TextKey } = { other: 'copy.other', newer: 'copy.newer', damaged: 'copy.damaged' };

type Step =
  | { readonly at: 'choose'; readonly wrong?: TextKey }
  | { readonly at: 'code'; readonly copy: LockedCopy; readonly wrong?: TextKey }
  | { readonly at: 'found'; readonly saved: SavedPerson; readonly wrong?: TextKey };

export function bringBack({ words, lang, way, replaces, report }: BringBackView): HTMLElement {
  const whole = el('div', { class: 'stack', id: 'bring-back' });
  let typed = '';

  /** Runs a step that takes a moment: its button says so and cannot be pressed twice. */
  const during = (control: HTMLButtonElement, work: () => Promise<Step | null>, failed: Step): void => {
    control.disabled = true;
    control.textContent = words['files.working'];
    work().then(
      (next) => {
        if (next !== null) show(next);
      },
      (error: unknown) => {
        report('bring back', error);
        show(failed);
      },
    );
  };

  /** The button that asks for the file; it stays at every step, for whoever took the wrong one. */
  const chooser = (kind: 'secondary' | 'quiet'): readonly HTMLElement[] => {
    const input = el('input', { type: 'file', id: 'copy-file', hidden: true, accept: '.txt,text/plain' });
    const ask = action(kind, [words['copy.choose']], () => {
      input.click();
    }, { id: 'copy-choose' });
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file === undefined) return;
      during(ask, async () => {
        const text = await textIn(file).catch(() => undefined);
        if (text === undefined) return { at: 'choose', wrong: 'copy.unreadable' };
        if (text === null) return { at: 'choose', wrong: 'copy.other' };
        const reading = await way.read(text);
        return reading.status === 'read' ? { at: 'code', copy: reading.value } : { at: 'choose', wrong: UNREAD[reading.status] };
      }, { at: 'choose', wrong: 'copy.put.failed' });
    });
    return [ask, input];
  };

  const choose = (wrong: TextKey | undefined): readonly HTMLElement[] => [...(wrong === undefined ? [] : [line(words[wrong], 'caution')]), ...chooser('secondary')];

  const enter = (step: Extract<Step, { readonly at: 'code' }>): readonly HTMLElement[] => {
    const { copy, wrong } = step;
    const open = action('primary', [words['copy.open']], () => {
      const code = typedCode(typed);
      if (code === null) {
        show({ at: 'code', copy, wrong: 'copy.enter.wrong' });
        return;
      }
      during(open, async () => {
        const found = await way.open(copy, code);
        if (found === null) return { at: 'code', copy, wrong: 'copy.not-opened' };
        return found.status === 'read' ? { at: 'found', saved: found.value } : { at: 'choose', wrong: UNREAD[found.status] };
      }, { at: 'code', copy, wrong: 'copy.put.failed' });
    }, { id: 'copy-open' });
    return [
      field({
        id: 'copy-code',
        label: words['copy.enter'],
        value: typed,
        hint: words['copy.enter.line'],
        ...(wrong === undefined ? {} : { problem: words[wrong] }),
        inputMode: 'numeric',
        onInput: (value) => {
          typed = value;
        },
      }),
      open,
      ...chooser('quiet'),
    ];
  };

  const found = (step: Extract<Step, { readonly at: 'found' }>): readonly HTMLElement[] => {
    const { saved, wrong } = step;
    const facts = list([row({ label: words['copy.name'], value: nameIn(saved) ?? '' }), row({ label: words['copy.saved'], value: momentText(saved.saved, lang) })]);
    facts.classList.add('facts');
    const put = action('primary', [words['copy.put']], () => {
      during(put, async () => {
        await way.putBack(saved);
        return null;
      }, { at: 'found', saved, wrong: 'copy.put.failed' });
    }, { id: 'copy-put' });
    const missing = saved.leftOut === 0 ? [] : [line(words['files.left-out'](String(saved.leftOut)), 'caution')];
    return [facts, ...missing, ...(wrong === undefined ? [] : [line(words[wrong], 'caution')]), ...(replaces ? [el('p', {}, [words['copy.replaces']])] : []), put, ...chooser('quiet')];
  };

  const FOCUS: { readonly [K in Step['at']]: string } = { choose: 'copy-choose', code: 'copy-code', found: 'copy-put' };
  const draw = (step: Step): void => {
    whole.replaceChildren(...(step.at === 'choose' ? choose(step.wrong) : step.at === 'code' ? enter(step) : found(step)));
  };
  const show = (step: Step): void => {
    draw(step);
    if (whole.isConnected) document.getElementById(FOCUS[step.at])?.focus();
  };
  draw({ at: 'choose' });
  return whole;
}
