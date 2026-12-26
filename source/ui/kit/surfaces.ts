/**
 * The kit's surfaces (PLAN §12–13): cards, list rows, plain lines, badges and the sheet. Calm structure
 * with warmth: one surface colour, soft corners, borders that only separate, no shadows but where
 * something floats above the page.
 */

import { inGroups } from '../../domain/copy-code.ts';
import { button, el, type Child } from './dom.ts';
import { icon, type IconName } from './icons.ts';

/** A card: a section of a screen, titled when `title` is given (its heading names the section). */
export function card(id: string, title: string | null, children: readonly Child[]): HTMLElement {
  if (title === null) return el('section', { class: 'card', id }, children);
  return el('section', { class: 'card', id, 'aria-labelledby': `${id}-title` }, [el('h2', { id: `${id}-title` }, [title]), ...children]);
}

export interface RowOptions {
  readonly label: string;
  readonly detail?: string;
  /** A value shown at the end, such as "3 sets". */
  readonly value?: string;
  readonly icon?: IconName;
  /** A link's address, or an action; a row with neither is plain. */
  readonly href?: string;
  readonly onSelect?: () => void;
  readonly id?: string;
}

/** A row in a list: a link, a button or plain text, with an icon, a detail line and a value. */
export function row(options: RowOptions): HTMLLIElement {
  const parts: Child[] = [
    ...(options.icon === undefined ? [] : [icon(options.icon)]),
    el('span', { class: 'row-text' }, [
      el('span', { class: 'row-label' }, [options.label]),
      ...(options.detail === undefined ? [] : [el('span', { class: 'row-detail' }, [options.detail])]),
    ]),
    ...(options.value === undefined ? [] : [el('span', { class: 'row-value num' }, [options.value])]),
    ...(options.href !== undefined || options.onSelect !== undefined ? [icon('chevron')] : []),
  ];
  if (options.href !== undefined) return el('li', {}, [el('a', { class: 'row', href: options.href, id: options.id }, parts)]);
  if (options.onSelect !== undefined) return el('li', {}, [button({ class: 'row', id: options.id }, parts, options.onSelect)]);
  return el('li', {}, [el('div', { class: 'row' }, parts)]);
}

export function list(rows: readonly HTMLLIElement[]): HTMLUListElement {
  return el('ul', { class: 'list' }, rows);
}

export type Tone = 'info' | 'caution';

/** One plain line that says something holds, with a way to close it. */
export function line(
  text: string,
  tone: Tone,
  close?: { readonly label: string; readonly onClose: () => void },
  action?: { readonly label: string; readonly id: string; readonly onAct: () => void },
): HTMLParagraphElement {
  return el('p', { class: `line ${tone}${action === undefined && close === undefined ? '' : ' with-action'}`, role: 'status' }, [
    icon('info'),
    el('span', {}, [text]),
    ...(action === undefined ? [] : [button({ class: 'button', id: action.id }, [action.label], action.onAct)]),
    ...(close === undefined ? [] : [button({ class: 'button quiet' }, [close.label], close.onClose)]),
  ]);
}

/** A small label on something: "PR", "new". */
export function badge(text: string): HTMLSpanElement {
  return el('span', { class: 'badge' }, [text]);
}

export interface Sheet {
  readonly element: HTMLDialogElement;
  open(): void;
  close(): void;
}

/**
 * A sheet that rises from the foot of the screen for one task (logging a set, choosing an amount). It
 * is a modal dialog: focus stays inside it, Escape closes it, and focus returns where it was.
 */
export function sheet(title: string, closeLabel: string, children: readonly Child[], id: string): Sheet {
  const titleId = `${id}-title`;
  const dialog = el('dialog', { class: 'sheet', id, 'aria-labelledby': titleId }, []);
  let opener: Element | null = null;
  const close = (): void => {
    dialog.close();
  };
  dialog.append(
    el('div', { class: 'sheet-head' }, [
      el('h2', { id: titleId, tabindex: -1 }, [title]),
      button({ class: 'button quiet icon-only', 'aria-label': closeLabel }, [icon('close')], close),
    ]),
    el('div', { class: 'sheet-body' }, children),
  );
  dialog.addEventListener('close', () => {
    if (opener instanceof HTMLElement) opener.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  return {
    element: dialog,
    open: () => {
      opener = document.activeElement;
      dialog.showModal();
      const heading = dialog.querySelector('h2');
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true });
    },
    close,
  };
}

/** Digits to be written down by hand, in groups of four. */
export const digits = (id: string, shown: string): HTMLElement =>
  el('p', { class: 'digits num', id }, inGroups(shown).split(' ').map((group) => el('span', {}, [`${group} `])));
