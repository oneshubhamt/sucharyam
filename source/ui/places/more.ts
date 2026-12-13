/**
 * More (PLAN §7–8): settings now; insights, the 12-week heatmap, Copy backup / Restore and Copy
 * diagnostics with the Gym presentation (package 1.6).
 */

import { heading } from '../kit/dom.ts';
import { list, row } from '../kit/surfaces.ts';
import { labelOf } from './registry.ts';
import type { Screen } from './screen.ts';

export const more: Screen = {
  render(target, view) {
    const { words } = view;
    target.append(
      heading(words[labelOf('more', view.preset)]),
      list([row({ href: view.href('settings'), id: 'more-settings', icon: 'settings', label: words['place.more.settings'] })]),
    );
  },
};
