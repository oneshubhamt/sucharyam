/** One page of the teaching about the operation, to read or to hear; from each the next is one tap away. Until the physiotherapist has written it, it says so. */

import { soundsOf } from '../../app/sounds.ts';
import { action } from '../kit/controls.ts';
import { el, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { reading } from '../kit/listen.ts';
import { inWords, nowOnPage } from './programme.ts';
import type { Screen, ScreenView } from './screen.ts';

/** Which of them is open: the first, until one is chosen. */
let open = 0;

export function openLesson(view: ScreenView, index: number): void {
  open = index;
  view.go('lesson');
}

export const lesson: Screen = {
  render(target, view) {
    const { words, lang } = view;
    const now = nowOnPage(target, view);
    if (now === null) return;
    const { [open]: shown, [open + 1]: next } = now.plan.teaching;
    if (shown === undefined) {
      view.go('teaching');
      return;
    }
    const title = heading(inWords(shown.title, lang));
    target.append(
      el('a', { class: 'back', id: 'lesson-back', href: view.href('teaching') }, [icon('back'), words['simple.teaching.title']]),
      ...(shown.text === null
        ? [title, el('p', { class: 'unchecked' }, [words['day.teaching.unwritten']])]
        : [reading(title, shown.text.paragraphs.map((one) => inWords(one, lang)), soundsOf(shown.text.paragraphs, lang), { hear: words['simple.teaching.listen'], stop: words['simple.day.listen.stop'] })]),
      // At the end of the text, not over it.
      el('div', { class: 'read-on' }, [
        next === undefined
          ? el('a', { class: 'button primary', id: 'lesson-end', href: view.href('day') }, [words['simple.door.back']])
          : action('primary', [inWords(next.title, lang), icon('chevron')], () => {
            open += 1;
            view.redraw();
          }, { id: 'lesson-next' }),
      ]),
    );
  },
};
