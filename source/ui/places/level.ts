/**
 * The level someone is on and what comes next (the owner's sister, 22 Dec 2026; RESEARCH §2), to look at only: whoever
 * gave the programme moves them on, behind the door. No progress bar and no count of days: it is not theirs to earn.
 */

import { itemsAt } from '../../core/programme.ts';
import { exerciseOf } from '../../app/library.ts';
import { el, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { inWords, nowOf, pictureOf, trialLine, unknownDay } from './programme.ts';
import type { Screen } from './screen.ts';

export const level: Screen = {
  render(target, view) {
    const { words, lang } = view;
    const now = nowOf(view);
    if (now === 'unknown') {
      unknownDay(target, view);
      return;
    }
    if (now === null) {
      view.go('today');
      return;
    }
    const place = (number: number): string => {
      if (number === now.level) return words['simple.level.here'];
      return number < now.level ? words['simple.level.before'] : words['simple.level.next'];
    };
    target.append(
      el('a', { class: 'back', id: 'level-back', href: view.href('day') }, [icon('back'), words['simple.day-strip']]),
      heading(words['simple.level.title']),
      ...trialLine(view),
      el('p', {}, [words['day.level.line']]),
      el('ol', { class: 'levels' }, now.plan.levels.map((_, index) => {
        const number = index + 1;
        const exercises = itemsAt(now.plan, number).flatMap(({ exercise }) => exerciseOf(exercise.id, exercise.version) ?? []);
        return el('li', { class: number === now.level ? 'card here' : 'card', 'aria-current': number === now.level ? 'step' : undefined }, [
          el('h2', {}, [words['day.level'](String(number))]),
          el('p', { class: 'muted' }, [place(number)]),
          el('ul', { class: 'level-exercises' }, exercises.map((exercise) => el('li', {}, [el('span', { class: 'thumb', 'aria-hidden': 'true' }, [pictureOf(view, exercise)]), inWords(exercise.name, lang)]))),
        ]);
      })),
    );
  },
};
