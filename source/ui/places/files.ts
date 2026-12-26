/**
 * The file that leaves this phone (SECURITY §4), behind the For family door where there is one: on a phone set up for a study
 * the study's own, with the check number for its form; for the family, a saved copy with the code that opens it, bringing
 * one back, and going back to what was here before.
 *
 * A file is made first and handed to the phone with a second tap: making it takes a moment, and a phone opens its share
 * sheet only straight after a tap.
 */

import { bringsBack, fileOf, hasStudyKey, type MadeFile } from '../../app/files.ts';
import type { CopyCode } from '../../domain/copy-code.ts';
import { StorageRefused } from '../../domain/store.ts';
import { bringBack } from '../bring-back.ts';
import { action } from '../kit/controls.ts';
import { el, heading } from '../kit/dom.ts';
import { dayRange, momentText } from '../kit/locale.ts';
import { giveFile } from '../kit/share.ts';
import { card, digits, line, list, row } from '../kit/surfaces.ts';
import { labelOf } from './registry.ts';
import type { Screen, ScreenView } from './screen.ts';

const paragraph = (text: string): HTMLElement => el('p', {}, [text]);

/** Makes a file with one tap and hands it over with the next. `beside` is what is shown of it. */
function making<T extends MadeFile>(view: ScreenView, make: () => Promise<T>, beside: (made: T) => readonly HTMLElement[]): HTMLElement {
  const { words, report } = view;
  const place = el('div', { class: 'stack', role: 'status' });
  const begin = (problem: HTMLElement | null): void => {
    const start = action('primary', [words['files.make']], () => {
      start.disabled = true;
      start.textContent = words['files.working'];
      make().then(
        (made) => {
          const send = action('primary', [words['files.send']], () => {
            void giveFile(made.name, made.text);
          }, { id: 'file-send' });
          place.replaceChildren(...beside(made), ...(made.leftOut === 0 ? [] : [line(words['files.left-out'](String(made.leftOut)), 'caution')]), send);
          send.focus({ preventScroll: true });
        },
        (error: unknown) => {
          report('make a file', error);
          begin(line(words[error instanceof StorageRefused && error.reason !== 'stale' ? 'files.newer' : 'files.failed'], 'caution'));
        },
      );
    }, { id: 'file-make' });
    place.replaceChildren(...(problem === null ? [] : [problem]), start);
  };
  begin(null);
  return place;
}

function studyCard(view: ScreenView): HTMLElement {
  const { words, lang } = view;
  if (!hasStudyKey) return card('study-file', null, [line(words['export.no-key'], 'caution')]);
  const makes = making(view, view.files.makeExport, ({ check, content: { code, count, first, last } }) => {
    const facts = list([
      row({ label: words['setup.code'], value: code }),
      row({ label: words['export.answers'], value: String(count) }),
      ...(first === undefined || last === undefined ? [] : [row({ label: words['export.days'], value: dayRange(first, last, lang) })]),
    ]);
    facts.classList.add('facts');
    return [facts, el('h2', {}, [words['export.check']]), digits('check-number', check), paragraph(words['export.check.line'])];
  });
  return card('study-file', null, [paragraph(words['export.line']), makes]);
}

const codeShown = ({ words }: ScreenView, code: CopyCode): readonly HTMLElement[] => [el('h2', {}, [words['copy.code']]), digits('copy-code-shown', code), paragraph(words['copy.code.line'])];

function saveCard(view: ScreenView): HTMLElement {
  const { words, files, report } = view;
  const code = el('div', { class: 'stack' });
  const makes = making(view, files.makeCopy, (made) => {
    code.replaceChildren();
    return codeShown(view, made.code);
  });
  files.copyCode().then((known) => {
    if (known === null) return;
    code.replaceChildren(action('quiet', [words['copy.code.show']], () => {
      code.replaceChildren(...codeShown(view, known));
    }, { id: 'copy-code-show' }));
  }, (error: unknown) => {
    report('read the code', error);
  });
  return card('copy-save', words['copy.save'], [paragraph(words['copy.save.line']), makes, code]);
}

/** What was here before others took its place, if anything was and still opens. */
function keptCard(view: ScreenView): HTMLElement {
  const { words, lang, files: { bringBack: way }, report } = view;
  const place = el('div');
  way.kept().then((people) => {
    if (people.length === 0) return;
    const shown = people.flatMap(({ id, name, at }) => {
      const go = action('secondary', [words['copy.kept.go']], () => {
        go.disabled = true;
        way.goBack(id).catch((error: unknown) => {
          report('go back', error);
          go.replaceWith(line(words['copy.put.failed'], 'caution'));
        });
      });
      return [list([row({ label: name, detail: words['copy.kept.on'](momentText(at, lang)) })]), go];
    });
    place.replaceChildren(card('copy-kept', words['copy.kept'], [el('div', { class: 'stack' }, shown)]));
  }, (error: unknown) => {
    report('read what was kept', error);
  });
  return place;
}

function cards(view: ScreenView): readonly HTMLElement[] {
  const { words, lang, files, report } = view;
  if (view.study.held) return [line(words['setup.held'], 'caution')];
  const file = fileOf(view.study);
  if (file === 'study') return [studyCard(view), ...(bringsBack ? [keptCard(view)] : [])];
  if (file === null || !bringsBack) return [line(words['export.no-setup'], 'info')];
  return [
    ...(view.canWrite ? [saveCard(view)] : [line(words['settings.readOnly'], 'caution')]),
    card('copy-bring', words['copy.bring'], [bringBack({ words, lang, way: files.bringBack, replaces: true, report })]),
    keptCard(view),
  ];
}

/** What is on the screen, kept while it is open: another tab's change draws the screen again, and must not lose a code half typed. */
let open: { readonly as: string; readonly shown: readonly HTMLElement[] } | null = null;

export const files: Screen = {
  render(target, view) {
    const { words, lang, preset, profile, study } = view;
    const as = JSON.stringify([profile.id, lang, view.canWrite, study.held, study.setup?.rev]);
    if (open?.as !== as) {
      if (open === null) {
        window.addEventListener('hashchange', () => {
          open = null;
        }, { once: true });
      }
      open = { as, shown: cards(view) };
    }
    target.append(el('a', { class: 'back', href: view.href('settings'), id: 'files-back' }, [words['settings.back']]), heading(words[labelOf('files', preset)]), ...open.shown);
  },
};
