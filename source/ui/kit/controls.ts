/**
 * The kit's controls (PLAN §12–13): each works by touch, mouse and keyboard, has a name, shows focus,
 * and is at least 44 px to touch at the base size, larger with the person's text size. Words come from
 * the caller, who takes them from the word list.
 */

import { button, el, type Child } from './dom.ts';
import { icon } from './icons.ts';

export type ButtonVariant = 'primary' | 'primary big' | 'secondary' | 'quiet' | 'big';

/** A button in one of the kit's variants. */
export function action(variant: ButtonVariant, children: readonly Child[], run: () => void, attributes: Readonly<Record<string, string | boolean | undefined>> = {}): HTMLButtonElement {
  return button({ ...attributes, class: `button ${variant}` }, children, run);
}

export interface StepperOptions {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  /** How the value is shown, in the page's language. */
  readonly show: (value: number) => string;
  /** The next value down and up, or the same value at a bound. */
  readonly less: number;
  readonly more: number;
  readonly lessLabel: string;
  readonly moreLabel: string;
  readonly disabled?: boolean;
  /** One tap, down or up. A step, not a value: a tap that comes before the last one is drawn still counts. */
  readonly onStep: (direction: -1 | 1) => void;
}

/**
 * A value stepped down or up with two large buttons, the value between them (the gym stepper, the text
 * size). The value is announced when it changes; a button at its bound is disabled.
 */
export function stepper(options: StepperOptions): HTMLElement {
  const labelId = `${options.id}-label`;
  const valueId = `${options.id}-value`;
  const step = (to: number, which: 'less' | 'more', name: string): HTMLButtonElement =>
    button(
      {
        class: 'button secondary step',
        id: `${options.id}-${which}`,
        'aria-label': name,
        'aria-describedby': valueId,
        disabled: options.disabled === true || to === options.value,
      },
      [icon(which === 'less' ? 'minus' : 'plus')],
      (event) => {
        // Safari does not focus a button that is clicked; focused, it keeps its place when the screen is drawn again.
        if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus({ preventScroll: true });
        options.onStep(which === 'less' ? -1 : 1);
      },
    );
  return el('div', { class: 'stepper', role: 'group', 'aria-labelledby': labelId, 'data-control': options.id }, [
    el('span', { class: 'label', id: labelId }, [options.label]),
    el('div', { class: 'stepper-row' }, [
      step(options.less, 'less', options.lessLabel),
      el('output', { id: valueId, class: 'value num', 'aria-live': 'polite' }, [options.show(options.value)]),
      step(options.more, 'more', options.moreLabel),
    ]),
  ]);
}

export interface ToggleOptions {
  readonly id: string;
  readonly label: string;
  readonly on: boolean;
  readonly disabled?: boolean;
  readonly onChange: (on: boolean) => void;
}

/** An on/off setting: a switch, named by its label, read as on or off. */
export function toggle(options: ToggleOptions): HTMLButtonElement {
  return button(
    { class: 'toggle', id: options.id, role: 'switch', 'aria-checked': String(options.on), disabled: options.disabled === true },
    [el('span', { class: 'toggle-label' }, [options.label]), el('span', { class: 'track', 'aria-hidden': 'true' }, [el('span', { class: 'knob' })])],
    () => {
      options.onChange(!options.on);
    },
  );
}

/** A chip that is on or off, for filters (a muscle group, a kind of food). */
export function chip(label: string, pressed: boolean, onToggle: (pressed: boolean) => void, id?: string): HTMLButtonElement {
  return button({ class: 'chip', id, 'aria-pressed': String(pressed) }, [label], () => {
    onToggle(!pressed);
  });
}

export interface FieldOptions {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
  /** What is wrong with the value, said below the field and read with it. */
  readonly problem?: string;
  readonly type?: 'text' | 'search' | 'date' | 'time';
  /** The first and last dates a date field offers. */
  readonly min?: string;
  readonly max?: string;
  /** Whether a phone's keyboard starts in capitals, without correcting what is typed: for a code. */
  readonly capitals?: boolean;
  readonly inputMode?: 'text' | 'decimal' | 'numeric';
  readonly onInput: (value: string) => void;
}

/** A text, date or time field with its label above it, an optional hint and what is wrong below; a search field has its icon. */
export function field(options: FieldOptions): HTMLElement {
  const hintId = options.hint === undefined ? undefined : `${options.id}-hint`;
  const problemId = options.problem === undefined ? undefined : `${options.id}-problem`;
  const described = [problemId, hintId].filter((id) => id !== undefined).join(' ');
  const input = el('input', {
    id: options.id,
    type: options.type ?? 'text',
    value: options.value,
    inputmode: options.inputMode,
    'aria-describedby': described === '' ? undefined : described,
    'aria-invalid': problemId === undefined ? undefined : 'true',
    min: options.min,
    max: options.max,
    autocapitalize: options.capitals === true ? 'characters' : undefined,
    spellcheck: options.capitals === true ? 'false' : undefined,
    autocomplete: 'off',
  });
  input.addEventListener('input', () => {
    options.onInput(input.value);
  });
  return el('div', { class: options.type === 'search' ? 'field search' : 'field' }, [
    el('label', { for: options.id }, [options.label]),
    el('div', { class: 'input-row' }, [...(options.type === 'search' ? [icon('search')] : []), input]),
    ...(options.problem === undefined || problemId === undefined ? [] : [el('p', { class: 'wrong', id: problemId }, [icon('info'), el('span', {}, [options.problem])])]),
    ...(options.hint === undefined || hintId === undefined ? [] : [el('p', { class: 'hint', id: hintId }, [options.hint])]),
  ]);
}
