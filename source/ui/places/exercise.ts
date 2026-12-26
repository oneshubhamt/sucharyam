/**
 * One exercise of the library, whole (PLAN §10): as a patient sees it, and below that how it is done, precisely, and where
 * that comes from, for the physiotherapist who checks it. From each the next is one tap away.
 */

import { exercisesByComponent } from '../../app/library.ts';
import type { Exercise, Words } from '../../domain/exercise.ts';
import { action } from '../kit/controls.ts';
import { el, heading, type Child } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { idText, PHYSIO, rangeTexts } from '../kit/words/physio.ts';
import { inWords, movingFigure, stepsOf, uncheckedLine } from './programme.ts';
import type { Screen, ScreenView } from './screen.ts';

const ALL = exercisesByComponent().flatMap(({ component, exercises }) => exercises.map((exercise) => ({ component, exercise })));

/** Which of them is open: the first, until one is chosen. */
let open = 0;

export function openInLibrary(view: ScreenView, chosen: Exercise): void {
  open = ALL.findIndex(({ exercise }) => exercise === chosen);
  view.go('exercise');
}

const said = (words: readonly Words[]): readonly Child[] => words.map(({ en }) => el('p', {}, [en]));
const ids = (some: readonly string[]): readonly Child[] => (some.length === 0 ? [] : [el('p', {}, [idText(some)])]);

function forThePhysio({ otherNames, how, muscles, equipment, precautions, sources }: Exercise): HTMLElement {
  const parts: readonly (readonly [title: string, lines: readonly Child[]])[] = [
    [PHYSIO.otherNames, said(otherNames)],
    [PHYSIO.start, said([how.start])],
    [PHYSIO.movement, said([how.movement])],
    [PHYSIO.ranges, rangeTexts(how.ranges).map((text) => el('p', { class: 'num' }, [text]))],
    [PHYSIO.tempo, said([how.tempo])],
    [PHYSIO.breathing, said([how.breathing])],
    [PHYSIO.mistakes, said(how.mistakes)],
    [PHYSIO.avoid, said(how.avoid)],
    [PHYSIO.primary, ids(muscles.primary)],
    [PHYSIO.secondary, ids(muscles.secondary)],
    [PHYSIO.tertiary, ids(muscles.tertiary)],
    [PHYSIO.equipment, ids(equipment)],
    [PHYSIO.precautions, ids(precautions)],
    [PHYSIO.sources, sources.map(({ title, url, gives }) => el('p', {}, [url === undefined ? title : el('a', { href: url, target: '_blank', rel: 'noreferrer' }, [title]), el('span', { class: 'muted' }, [` ${gives}`])]))],
  ];
  return el('section', { class: 'card for-physio', id: 'for-physio', lang: 'en', 'aria-labelledby': 'for-physio-title' }, [
    el('h2', { id: 'for-physio-title' }, [PHYSIO.title]),
    el('p', { class: 'muted' }, [PHYSIO.about]),
    ...parts.filter(([, lines]) => lines.length > 0).flatMap(([title, lines]) => [el('h3', {}, [title]), ...lines]),
  ]);
}

export const exercise: Screen = {
  render(target, view) {
    const { words, lang } = view;
    const shown = ALL[open];
    if (shown === undefined) return;
    const next = ALL[open + 1];
    target.append(
      el('a', { class: 'back', id: 'exercise-back', href: view.href('library') }, [icon('back'), words['library.title']]),
      el('p', { class: 'muted' }, [words[`library.${shown.component}`]]),
      ...uncheckedLine(shown.exercise, view),
      heading(inWords(shown.exercise.name, lang)),
      movingFigure(view, shown.exercise),
      stepsOf(view, shown.exercise),
      forThePhysio(shown.exercise),
      el('div', { class: 'reach' }, [
        next === undefined
          ? el('a', { class: 'button primary big', id: 'library-end', href: view.href('library') }, [words['library.title']])
          : action('primary big', [`${words['simple.day.next']}: ${inWords(next.exercise.name, lang)}`], () => {
            open += 1;
            view.redraw();
          }, { id: 'library-next' }),
      ]),
    );
  },
};
