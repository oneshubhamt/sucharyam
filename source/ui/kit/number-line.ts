/**
 * A band that darkens from the first step to the last, with a mark and a number for each and words under some, as a pain
 * scale is printed: one is picked by a tap, shown large in a tag that points to it, and given only when it is saved, since on a phone the steps lie closer together than a fingertip is wide. Nothing is
 * picked beforehand and nothing is dragged, for both draw answers towards where they start. Beneath it is a set of
 * radio buttons, so the arrow keys and a screen reader work as they do for any choice.
 */

import { action } from './controls.ts';
import { el } from './dom.ts';

export interface NumberLineOptions {
  /** Its name; the steps are `id-0` and on, and the button that gives the answer is `id-save`. */
  readonly id: string;
  readonly label: string;
  /** The last number: it begins at 0. */
  readonly last: number;
  /** What the first, the middle and the last number stand for. */
  readonly means: readonly [first: string, middle: string, last: string];
  readonly chosen: number | null;
  readonly save: string;
  readonly onSave: (value: number) => void;
}

export function numberLine({ id, label, last, means, chosen, save, onSave }: NumberLineOptions): HTMLElement {
  let picked = chosen;
  const tag = el('div', { class: 'tag', 'aria-hidden': 'true' });
  const give = action('primary big', [save], () => {
    if (picked !== null) onSave(picked);
  }, { id: `${id}-save` });
  const line = el('div', { class: 'steps-line', role: 'radiogroup', 'aria-label': label }, Array.from({ length: last + 1 }, (_, value) => {
    const word = means[(value / last) * 2];
    const input = el('input', { type: 'radio', name: id, id: `${id}-${String(value)}`, checked: value === chosen, 'aria-label': word === undefined ? undefined : `${String(value)}, ${word}` });
    input.addEventListener('change', () => {
      picked = value;
      show();
    });
    return el('label', {}, [input, el('span', { class: 'num' }, [String(value)])]);
  }));
  const scale = el('div', { class: 'scale' }, [tag, line, el('div', { class: 'means', 'aria-hidden': 'true' }, means.map((word) => el('span', {}, [word])))]);
  scale.style.setProperty('--steps', String(last + 1));
  const show = (): void => {
    tag.replaceChildren(...(picked === null ? [] : [el('span', { class: 'num' }, [String(picked)])]));
    scale.style.setProperty('--picked', String(picked ?? 0));
    give.disabled = picked === null;
  };
  show();
  return el('div', { class: 'number-line' }, [scale, give]);
}
