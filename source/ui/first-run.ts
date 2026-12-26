/**
 * First run (PLAN §5): three big buttons, हिंदी, English and ಕನ್ನಡ; then "Who is this for?", with the presentations
 * as picture cards. Nothing else is asked before first use (PLAN §4): the profile is made with the chosen
 * language and presentation (in the study's app, which has one, the language alone), the presentation's text size, the device's theme and time zone, and a name
 * the person can change later.
 *
 * Every control is a button, so it works by touch, mouse and keyboard alike; each step's heading takes
 * focus when the step opens. Nothing is stored until a presentation is chosen.
 */

import type { FirstPaint } from '../core/first-paint.ts';
import type { Language } from '../domain/choices.ts';
import { button, el, focusHeading, heading } from './kit/dom.ts';
import { applyFirstPaint } from './kit/first-paint.ts';
import { icon } from './kit/icons.ts';
import { LANGUAGE_ORDER } from './kit/locale.ts';
import { wordsFor } from './kit/words/words.ts';
import type { Preset } from './presentations/preset.ts';
import { PRESET_ORDER, PRESETS } from './presentations/presets.ts';

export interface FirstRunParts {
  readonly page: HTMLElement;
  readonly container: HTMLElement;
  readonly firstPaint: FirstPaint;
  /** Makes the profile; the app then starts as it does on any later start. */
  readonly create: (lang: Language, preset: Preset, name: string) => Promise<void>;
  /** Offers to bring back a saved copy instead, where this copy of the app has them; `back` returns here. */
  readonly bringBack: ((lang: Language, back: () => void) => void) | null;
}

/**
 * Fetches every language's letters while the person is choosing. Otherwise the tap that chooses a language lays the
 * next screen out twice, once in the phone's own letters and again when these arrive, which is slow on a modest phone.
 */
async function fetchLetters(): Promise<void> {
  const { fontFamily } = getComputedStyle(document.body);
  await Promise.all(
    LANGUAGE_ORDER.flatMap((lang) => [400, 600].map((weight) => document.fonts.load(`${String(weight)} 1em ${fontFamily}`, wordsFor(lang)[`language.${lang}`]))),
  );
}

export function showFirstRun(parts: FirstRunParts): void {
  const { bringBack } = parts;
  const main = el('main', { id: 'screen', 'data-screen': 'first-run-language' });
  parts.container.classList.remove('with-tabs');
  parts.container.replaceChildren(main);
  const status = el('p', { class: 'status', role: 'status', 'aria-live': 'polite' });

  const create = (lang: Language, preset: Preset): void => {
    const words = wordsFor(lang);
    const controls = main.querySelectorAll('button');
    for (const control of controls) control.disabled = true;
    status.lang = lang;
    status.textContent = words['firstRun.saving'];
    parts.create(lang, preset, words['profile.defaultName']).catch(() => {
      for (const control of controls) control.disabled = false;
      status.textContent = words['firstRun.failed'];
    });
  };

  const chooseLanguage = (): void => {
    main.dataset['screen'] = 'first-run-language';
    main.replaceChildren(
      heading(wordsFor(parts.firstPaint.lang)['app.name']),
      el(
        'div',
        { class: 'big-choices' },
        // Each language is named in its own script, the same in every list.
        LANGUAGE_ORDER.map((lang) =>
          button({ class: 'button big', lang, id: `first-run-${lang}` }, [wordsFor(lang)[`language.${lang}`]], () => {
            const [only, ...others] = PRESET_ORDER;
            if (only !== undefined && others.length === 0) create(lang, PRESETS[only]);
            else chooseWho(lang);
          }),
        ),
      ),
      status,
    );
  };

  const chooseWho = (lang: Language): void => {
    const words = wordsFor(lang);
    applyFirstPaint(parts.page, { ...parts.firstPaint, lang, presentation: null, profileScope: null });
    document.title = words['app.name'];
    status.textContent = '';
    const cards = PRESET_ORDER.map((id) => {
      const preset = PRESETS[id];
      return button({ class: 'pick', id: `first-run-${id}`, 'data-presentation': id }, [
        icon(preset.icon),
        el('strong', {}, [words[preset.name]]),
        el('span', { class: 'muted' }, [words[preset.line]]),
      ], () => {
        create(lang, preset);
      });
    });
    main.dataset['screen'] = 'first-run-who';
    main.replaceChildren(
      button({ class: 'back', id: 'first-run-back' }, [words['firstRun.back']], () => {
        applyFirstPaint(parts.page, parts.firstPaint);
        chooseLanguage();
        focusHeading(main);
      }),
      heading(words['firstRun.who']),
      el('div', { class: 'picks' }, cards),
      status,
      ...(bringBack === null ? [] : [button({ class: 'button quiet', id: 'first-run-copy' }, [words['copy.bring']], () => {
        bringBack(lang, () => {
          parts.container.replaceChildren(main);
          focusHeading(main);
        });
      })]),
    );
    focusHeading(main);
  };

  chooseLanguage();
  document.fonts.ready.then(fetchLetters).catch(() => {
    // The phone's own letters stand in, as they do whenever a typeface cannot be fetched.
  });
}
