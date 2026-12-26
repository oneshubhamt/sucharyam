/** What to read about the operation (RESEARCH §2, 4), one short page to a topic: the list of them, reached from My day. */

import { el, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { list, row } from '../kit/surfaces.ts';
import { openLesson } from './lesson.ts';
import { inWords, nowOnPage } from './programme.ts';
import type { Screen } from './screen.ts';

export const teaching: Screen = {
  render(target, view) {
    const { words, lang } = view;
    const now = nowOnPage(target, view);
    if (now === null) return;
    target.append(
      el('a', { class: 'back', id: 'teaching-back', href: view.href('day') }, [icon('back'), words['simple.day-strip']]),
      heading(words['simple.teaching.title']),
      list(now.plan.teaching.map(({ id, title }, index) => row({ id: `lesson-${id}`, label: inWords(title, lang), onSelect: () => { openLesson(view, index); } }))),
    );
  },
};
