/**
 * Settings basics (PLAN §5): language, light or dark, text size, who the app is for, and who shows the exercises. Reached from
 * More, or in Simple through the For family door. Each change is a command, shown at once and saved
 * behind it, with Undo at the foot of the screen; moving to another presentation also gives its text size.
 */

import { stepScale } from '../../core/first-paint.ts';
import { fileOf } from '../../app/files.ts';
import { changeScale, choosePresentation, setSetting } from '../../app/commands.ts';
import { THEMES, type Language, type Theme } from '../../domain/choices.ts';
import { choiceGroup } from '../kit/choice.ts';
import { stepper } from '../kit/controls.ts';
import { el, heading } from '../kit/dom.ts';
import { line, list, row } from '../kit/surfaces.ts';
import { icon } from '../kit/icons.ts';
import { LANGUAGE_ORDER, localeOf } from '../kit/locale.ts';
import { backFromSettings, hasDoor } from '../kit/routes.ts';
import { PERSON_IDS } from '../../domain/figure-person.ts';
import type { TextKey } from '../kit/words/words.ts';
import { PRESET_ORDER, PRESETS } from '../presentations/presets.ts';
import { labelOf } from './registry.ts';
import type { Screen, ScreenView } from './screen.ts';

const THEME_NAMES: { readonly [K in Theme]: TextKey } = { auto: 'theme.auto', light: 'theme.light', dark: 'theme.dark' };

function percent(scale: number, lang: Language): string {
  return new Intl.NumberFormat(localeOf(lang), { style: 'percent', maximumFractionDigits: 0 }).format(scale);
}

function textSize(view: ScreenView): HTMLElement {
  const { words, settings } = view;
  return stepper({
    id: 'scale',
    label: words['settings.size'],
    value: settings.scale,
    show: (scale) => percent(scale, view.lang),
    less: stepScale(settings.scale, -1),
    more: stepScale(settings.scale, 1),
    lessLabel: words['settings.smaller'],
    moreLabel: words['settings.larger'],
    disabled: !view.canWrite,
    onStep: (direction) => {
      void view.act('undo.scale', changeScale(direction), (now) => ({ scale: stepScale(now.scale, direction) }));
    },
  });
}

export const settings: Screen = {
  render(target, view) {
    const { words, settings: now, canWrite } = view;
    target.append(
      el('a', { class: 'back', href: view.href(backFromSettings(view.preset)), id: 'settings-back' }, [words['settings.back']]),
      heading(words['settings.title']),
    );
    if (!canWrite) target.append(line(words['settings.readOnly'], 'caution'));
    const file = fileOf(view.study);
    const rows = [
      ...(hasDoor(view.preset) ? [row({ id: 'settings-setup', icon: 'simple', label: words['setup.title'], detail: view.study.setup?.code ?? words['setup.row.line'], href: view.href('setup') })] : []),
      ...(file === null ? [] : [row({ id: 'settings-files', icon: 'file', label: words[labelOf('files', view.preset)], detail: words[file === 'study' ? 'files.study.line' : 'files.copy.line'], href: view.href('files') })]),
      row({ id: 'settings-library', icon: 'training', label: words['library.title'], href: view.href('library') }),
    ];
    target.append(
      list(rows),
      choiceGroup({
        name: 'lang',
        legend: words['settings.language'],
        options: LANGUAGE_ORDER.map((lang) => ({ value: lang, label: [words[`language.${lang}`]], lang })),
        chosen: now.lang,
        disabled: !canWrite,
        onChoose: (lang) => {
          void view.act('undo.lang', setSetting('lang', lang), { lang });
        },
      }),
      choiceGroup({
        name: 'theme',
        legend: words['settings.theme'],
        options: THEMES.map((theme) => ({ value: theme, label: [words[THEME_NAMES[theme]]] })),
        chosen: now.theme,
        disabled: !canWrite,
        onChoose: (theme) => {
          void view.act('undo.theme', setSetting('theme', theme), { theme });
        },
      }),
      textSize(view),
      ...(PRESET_ORDER.length === 1 ? [] : [
        choiceGroup({
          name: 'presentation',
          legend: words['settings.who'],
          variant: 'cards',
          arrows: 'move',
          options: PRESET_ORDER.map((id) => {
            const preset = PRESETS[id];
            return {
              value: id,
              label: [icon(preset.icon), el('strong', {}, [words[preset.name]]), el('span', { class: 'muted' }, [words[preset.line]])],
            };
          }),
          chosen: now.presentation,
          disabled: !canWrite,
          onChoose: (id) => {
            const scale = PRESETS[id].scale;
            void view.act('undo.presentation', choosePresentation(id, scale), { presentation: id, scale });
          },
        }),
        el('p', { class: 'muted' }, [words['settings.who.line']]),
      ]),
      choiceGroup({
        name: 'figure',
        legend: words['settings.figure'],
        options: PERSON_IDS.map((id) => ({ value: id, label: [words[`figure.${id}`]] })),
        chosen: now.figure,
        disabled: !canWrite,
        onChoose: (figure) => {
          void view.act('undo.figure', setSetting('figure', figure), { figure });
        },
      }),
      el('p', { class: 'muted' }, [`${words['settings.credit']} ${words['figure.credit']}`]),
    );
  },
};
