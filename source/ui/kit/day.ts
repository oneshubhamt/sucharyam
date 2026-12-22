/**
 * A day of big cards (PLAN §6), shared by patients and the owner's mother: the strip that fills as the
 * day is kept, the card due now drawn large with its picture and one thing to do, and the rest of the
 * day compact below it. Words come from the caller. A dose is shown only where the presentation shows
 * numbers. Nothing is ever "missed": what is over and not done says "not today".
 *
 * Package S.2a draws a programme with these; until a person has one, Today shows the waiting card.
 */

import type { NumberLevel } from '../../domain/presentation.ts';
import { action } from './controls.ts';
import { el, type Child } from './dom.ts';
import { icon, type IconName } from './icons.ts';

export const DAY_MARKS = ['done', 'partly', 'not-today', 'to-come'] as const;
export type DayMark = (typeof DAY_MARKS)[number];

export interface DayItem {
  readonly id: string;
  /** What it is, in the words of the plan. */
  readonly name: string;
  readonly icon: IconName;
  readonly mark: DayMark;
  /** How much, such as "10 times, 3 rounds", if the plan says. */
  readonly dose?: string;
}

/** What each mark is called, for the compact cards and for screen readers. */
export type MarkNames = { readonly [K in DayMark]: string };

/** The mark's shape: filled when done, half when partly, a dash for not today, a ring for still to come. */
function markShape(mark: DayMark): HTMLElement {
  return el('span', { class: `mark ${mark}`, 'aria-hidden': 'true' }, mark === 'done' ? [icon('check')] : []);
}

/** The whole day at a glance, in order: each thing's picture, and whether it is kept. */
export function dayStrip(items: readonly DayItem[], label: string, marks: MarkNames): HTMLElement {
  return el(
    'ul',
    { class: 'day-strip', 'aria-label': label },
    items.map((item) =>
      el('li', { 'data-mark': item.mark }, [
        icon(item.icon),
        markShape(item.mark),
        el('span', { class: 'spoken' }, [`${item.name}: ${marks[item.mark]}`]),
      ]),
    ),
  );
}

function doseLine(item: DayItem, numbers: NumberLevel): readonly Child[] {
  return numbers === 'none' || item.dose === undefined ? [] : [el('p', { class: 'dose num' }, [item.dose])];
}

export interface DueCard {
  readonly item: DayItem;
  readonly numbers: NumberLevel;
  /** The moving figure, or a picture of the dish. */
  readonly picture: Child;
  readonly done: { readonly label: string; readonly run: () => void };
  readonly notToday: { readonly label: string; readonly run: () => void };
}

/** The one thing to do now, large enough to fill a phone: its name, its picture, one big button and a quiet way out. */
export function dueCard(card: DueCard): HTMLElement {
  const titleId = `due-${card.item.id}`;
  return el('section', { class: 'card due', 'aria-labelledby': titleId }, [
    el('h2', { id: titleId }, [card.item.name]),
    ...doseLine(card.item, card.numbers),
    el('div', { class: 'picture' }, [card.picture]),
    action('primary', [icon('check'), card.done.label], card.done.run, { id: `${titleId}-done` }),
    action('quiet', [card.notToday.label], card.notToday.run, { id: `${titleId}-not-today` }),
  ]);
}

/** The rest of the day, compact: each thing's picture and name, and what became of it. */
export function dayList(items: readonly DayItem[], numbers: NumberLevel, marks: MarkNames): HTMLElement {
  return el(
    'ul',
    { class: 'list day-list' },
    items.map((item) =>
      el('li', {}, [
        el('div', { class: 'row' }, [
          icon(item.icon),
          el('span', { class: 'row-text' }, [el('span', { class: 'row-label' }, [item.name]), ...doseLine(item, numbers), el('span', { class: 'row-detail' }, [marks[item.mark]])]),
          markShape(item.mark),
        ]),
      ]),
    ),
  );
}

/** What Today shows before there is anything in the day: one calm card. */
export function waitingCard(text: string, picture: IconName): HTMLElement {
  return el('div', { class: 'card waiting' }, [icon(picture), el('p', {}, [text])]);
}
