/**
 * What stands behind the For family door (PLAN §5; STATUS, package S.1): one plain page that says the
 * settings are not part of the day, with a big way back and a quiet way in. The shell shows it each time
 * the door is used, and in place of the settings when they are reached any other way (the browser's
 * back, an old address), so a tap by mistake never lands on something that changes the app.
 *
 * It is two taps, not a lock: it works the same by touch, keyboard and screen reader, and there is
 * nothing to remember. The patient's words, so every label is a `simple.` one.
 */

import { action } from '../kit/controls.ts';
import { el, heading } from '../kit/dom.ts';
import { labelOf } from './registry.ts';
import type { Screen } from './screen.ts';

export const family: Screen = {
  render(target, view) {
    const { words, preset } = view;
    target.append(
      heading(words[labelOf('family', preset)]),
      el('p', {}, [words['simple.door.line']]),
      el('div', { class: 'big-choices' }, [
        el('a', { class: 'button primary big', id: 'door-back', href: view.href('today') }, [words['simple.door.back']]),
        action('quiet', [words['simple.door.open']], view.openDoor, { id: 'door-open' }),
      ]),
    );
  },
};
