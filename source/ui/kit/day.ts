/**
 * The parts of a day of exercises (PLAN §6), shared by patients and the owner's mother: a mark for what became of
 * each, the row of them, the list of the day, what was just said, and the large things to press. Words come from the
 * caller. Nothing is ever "missed", and no mark speaks by its colour alone: each has its own shape, and its word
 * beside it or read aloud.
 */

import { button, el, type Child } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export const DAY_MARKS = ['done', 'partly', 'not-today', 'next', 'to-come'] as const;
export type DayMark = (typeof DAY_MARKS)[number];

/** What each mark is called. */
export type MarkNames = { readonly [K in DayMark]: string };

/** The mark's shape: filled when done, half when partly, a dash for not today, a thick ring for the next, a thin one for later. */
export function markShape(mark: DayMark): HTMLElement {
  return el('span', { class: `mark ${mark}`, 'aria-hidden': 'true' }, mark === 'done' ? [icon('check')] : []);
}

export interface Marked {
  readonly name: string;
  readonly mark: DayMark;
}

/** The whole day at a glance, in order. */
export function dayMarks(items: readonly Marked[], label: string, marks: MarkNames): HTMLElement {
  return el(
    'ul',
    { class: 'day-marks', 'aria-label': label },
    items.map(({ name, mark }) => el('li', {}, [markShape(mark), el('span', { class: 'spoken' }, [`${name}: ${marks[mark]}`])])),
  );
}

export interface PictureRow {
  readonly id: string;
  readonly name: string;
  readonly picture: Child;
}

/** A thing with its picture, which can be pressed; `after` stands at its end, before an arrow if it `opens`. */
export function pictureRow({ id, name, picture }: PictureRow, onSelect: () => void, { mark, detail, after = [], opens = true }: { readonly mark?: DayMark; readonly detail?: readonly Child[]; readonly after?: readonly Child[]; readonly opens?: boolean }): HTMLLIElement {
  return el('li', {}, [
    button({ class: mark === undefined ? 'row' : `row ${mark}`, id }, [
      el('span', { class: 'thumb', 'aria-hidden': 'true' }, [picture]),
      el('span', { class: 'row-text' }, [el('span', { class: 'row-label' }, [name]), ...(detail === undefined ? [] : [el('span', { class: 'row-detail' }, detail)])]),
      ...after,
      ...(opens ? [icon('chevron')] : []),
    ], onSelect),
  ]);
}

export interface DayRow extends Marked, PictureRow {
  /** The word that says it can be changed; without one, an arrow says that it opens. */
  readonly change?: string;
  readonly onSelect: () => void;
}

/** The day as a list, each thing with its picture and what became of it; every row can be pressed. */
export function dayList(rows: readonly DayRow[], marks: MarkNames): HTMLElement {
  return el(
    'ul',
    { class: 'list day-list' },
    rows.map(({ mark, change, onSelect, ...thing }) =>
      pictureRow(thing, onSelect, { mark, detail: [markShape(mark), marks[mark], ...(change === undefined ? [] : [el('span', { class: 'change' }, [change])])], opens: change === undefined }),
    ),
  );
}

/** What was just said, and the way back from it, which stays until the person goes on. */
export function saidCard(said: { readonly name: string; readonly what: string; readonly shape: Child }, undo: { readonly label: string; readonly run: () => void }): HTMLElement {
  return el('div', { class: 'said' }, [
    said.shape,
    el('p', { role: 'status' }, [el('strong', {}, [said.name]), ' ', el('span', {}, [said.what])]),
    button({ class: 'button', id: 'said-undo' }, [icon('undo'), undo.label], undo.run),
  ]);
}

export interface BigAnswer {
  readonly id: string;
  readonly label: string;
  /** Beside it: what it stands for, or that it is the one chosen. Such an answer takes the whole width. */
  readonly means?: string;
  /** Whether it takes the whole width without one. */
  readonly wide?: true;
  readonly before?: Child;
  readonly chosen?: boolean;
  readonly run: () => void;
}

/** Large answers to press: numbers side by side, as many as fit, faces or words one below the other. One tap answers. */
export function bigAnswers(label: string, answers: readonly BigAnswer[], layout: 'sets' | 'rows'): HTMLElement {
  return el(
    'div',
    { class: `big-answers ${layout}`, role: 'group', 'aria-label': label },
    answers.map(({ id, label: name, means, wide, before, chosen, run }) =>
      button(
        { class: `button${means !== undefined || wide === true ? ' wide' : ''}${chosen === true ? ' chosen' : ''}`, id, 'aria-pressed': chosen === undefined ? undefined : String(chosen) },
        [...(before === undefined ? [] : [before]), el('span', { class: 'num' }, [name]), ...(means === undefined ? [] : [el('small', {}, [means])])],
        run,
      ),
    ),
  );
}

/** A calm card that says how the day stands: nothing yet, a rest day, all of it answered. */
export function calmCard(title: string | HTMLHeadingElement, lines: readonly string[], picture: IconName): HTMLElement {
  return el('div', { class: 'card calm' }, [icon(picture), typeof title === 'string' ? el('p', { class: 'calm-title' }, [title]) : title, ...lines.map((text) => el('p', {}, [text]))]);
}
