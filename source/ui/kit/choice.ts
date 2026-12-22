/**
 * A set of choices of which one holds: a group of radio buttons, so it is named by its legend, moved
 * through with the arrow keys and read by screen readers as one choice, and each option is a large
 * touch target. Where choosing changes a great deal at once, the arrow keys only move between the options and
 * Space or Enter chooses (`arrows: 'move'`), so nobody crosses one presentation to reach another.
 */

import { el, type Child } from './dom.ts';

export interface Option<T extends string> {
  readonly value: T;
  /** The option's own words, or a picture card's parts. */
  readonly label: readonly Child[];
  /** Set where the option is in another language than the page (a language's own name). */
  readonly lang?: string;
}

export interface ChoiceGroup<T extends string> {
  /** The group's name in the form, and the start of each option's id. */
  readonly name: string;
  readonly legend: string;
  readonly options: readonly Option<T>[];
  readonly chosen: T;
  readonly disabled: boolean;
  readonly onChoose: (value: T) => void;
  /** A class for the group, for picture cards. */
  readonly variant?: 'cards';
  /** What the arrow keys do: choose as they go, as radio buttons usually do (the default), or only move. */
  readonly arrows?: 'choose' | 'move';
}

const ARROW_STEPS: ReadonlyMap<string, -1 | 1> = new Map([
  ['ArrowDown', 1],
  ['ArrowRight', 1],
  ['ArrowUp', -1],
  ['ArrowLeft', -1],
]);

/** Moves focus through the options without choosing. Space chooses the focused one by itself; Enter is made to. */
function moveOnly(inputs: readonly HTMLInputElement[], event: KeyboardEvent): void {
  const at = inputs.findIndex((input) => input === event.target);
  const step = ARROW_STEPS.get(event.key);
  if (at < 0 || (step === undefined && event.key !== 'Enter')) return;
  event.preventDefault();
  if (step === undefined) inputs[at]?.click();
  else inputs[(at + step + inputs.length) % inputs.length]?.focus();
}

export function choiceGroup<T extends string>(group: ChoiceGroup<T>): HTMLFieldSetElement {
  const inputs: HTMLInputElement[] = [];
  const options = group.options.map((option) => {
    const input = el('input', {
      type: 'radio',
      name: group.name,
      id: `${group.name}-${option.value}`,
      value: option.value,
      checked: option.value === group.chosen,
      disabled: group.disabled,
    });
    input.addEventListener('change', () => {
      if (input.checked) group.onChoose(option.value);
    });
    inputs.push(input);
    return el('label', { class: 'option', for: input.id, lang: option.lang }, [input, el('span', { class: 'option-text' }, [...option.label])]);
  });
  const set = el('fieldset', { class: group.variant === 'cards' ? 'choices cards' : 'choices', 'data-choice': group.name }, [
    el('legend', {}, [group.legend]),
    ...options,
  ]);
  if (group.arrows === 'move') {
    set.addEventListener('keydown', (event) => {
      moveOnly(inputs, event);
    });
  }
  return set;
}
