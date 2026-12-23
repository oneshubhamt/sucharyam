/**
 * Today (PLAN §5–8): the sections the presentation names, in its order. Each section says what it will
 * hold until the package that brings its content (`sections.ts`); Simple's day draws itself, whole, for someone on
 * a programme (`exercise-day.ts`).
 */

import type { SectionId } from '../../domain/presentation.ts';
import { calmCard } from '../kit/day.ts';
import { dayName } from '../kit/locale.ts';

import { el, heading } from '../kit/dom.ts';
import { card } from '../kit/surfaces.ts';
import { exerciseDay } from './exercise-day.ts';
import { labelOf } from './registry.ts';
import type { Screen, ScreenView } from './screen.ts';
import { SECTIONS } from './sections.ts';

/** The sections that draw themselves. */
const DRAWN: { readonly [K in SectionId]?: (view: ScreenView) => HTMLElement } = {
  'day-strip': (view) => el('section', { class: 'day-date' }, [el('p', {}, [dayName(view.today, view.lang)])]),
  'day-cards': (view) => el('section', {}, [calmCard(view.words['simple.day-cards.line'], [], 'simple')]),
};

function placeholderCard(id: SectionId, view: ScreenView): HTMLElement {
  const { title, line } = SECTIONS[id];
  return card(`section-${id}`, view.words[title], line === undefined ? [] : [el('p', { class: 'muted' }, [view.words[line]])]);
}

export const today: Screen = {
  render(target, view) {
    const { words, preset } = view;
    if (preset.today.includes('day-cards') && exerciseDay(target, view)) return;
    target.append(heading(words[preset.todayHeading ?? labelOf('today', preset)]));
    for (const id of preset.today) {
      const section = DRAWN[id]?.(view) ?? placeholderCard(id, view);
      section.dataset['section'] = id;
      target.append(section);
    }
  },
};
