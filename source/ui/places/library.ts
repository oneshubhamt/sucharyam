/**
 * Every exercise of the app, under the five components of the owner's sister (RESEARCH §2), for her to go through and
 * check one by one (owner, 26 Dec 2026). It is reached from the settings, so in Simple it stands behind the door: a
 * patient sees only the exercises they were given (PLAN §10).
 */

import { exercisesByComponent } from '../../app/library.ts';
import { pictureRow } from '../kit/day.ts';
import { el, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { openInLibrary } from './exercise.ts';
import { inWords, pictureOf } from './programme.ts';
import type { Screen } from './screen.ts';

export const library: Screen = {
  render(target, view) {
    const { words, lang } = view;
    const unchecked = (): HTMLElement => el('span', { class: 'unchecked-mark' }, [icon('info'), el('span', { class: 'spoken' }, [words['day.unchecked']])]);
    target.append(
      el('a', { class: 'back', id: 'library-back', href: view.href('settings') }, [words['settings.back']]),
      heading(words['library.title']),
      ...exercisesByComponent().flatMap(({ component, exercises }) => [
        el('h2', { id: `component-${component}` }, [words[`library.${component}`]]),
        el('ul', { class: 'list day-list', 'aria-labelledby': `component-${component}` }, exercises.map((exercise) =>
          pictureRow({ id: `library-${exercise.id}`, name: inWords(exercise.name, lang), picture: pictureOf(view, exercise) }, () => {
            openInLibrary(view, exercise);
          }, { after: exercise.checked === null ? [unchecked()] : [] }))),
      ]),
    );
  },
};
