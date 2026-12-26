/**
 * The study's reader (SECURITY §4): the page on the researcher's own computer that opens the patients' files with her key and
 * gives her one spreadsheet. She can make her key here too. It distrusts what it is given, says what does not agree
 * between files, and puts nothing right by itself. The key and what it opened are only in this page's memory.
 */

import { csvText } from '../core/csv.ts';
import { TABLE_HEAD, tableOf, warningsOf, type StudyFile, type Warning } from '../core/study-table.ts';
import { EDITION } from '../domain/edition.ts';
import { inGroups, typedCode, type CopyCode } from '../domain/copy-code.ts';
import { checkNumber, type FileReading, type Unread } from '../domain/file-outline.ts';
import { action, field } from './kit/controls.ts';
import { el, heading } from './kit/dom.ts';
import { dayRange, momentText } from './kit/locale.ts';
import { saveFile, textIn } from './kit/share.ts';
import { card, digits, line, list, row } from './kit/surfaces.ts';
import { READER } from './kit/words/reader.ts';

/** Her key, open. */
export interface OpenKey {
  readonly id: string;
  readonly open: (text: string) => Promise<FileReading<StudyFile> | { readonly status: 'not-yours' }>;
}

export interface NewKey {
  readonly id: string;
  readonly file: string;
  readonly code: CopyCode;
  readonly publicLine: string;
}

/** What the page does with keys and files, handed over by its entry. */
export interface ReaderWays {
  /** `null`: the code does not open it. */
  readonly openKey: (text: string, code: CopyCode) => Promise<FileReading<OpenKey> | null>;
  readonly newKey: () => Promise<NewKey>;
}

const paragraph = (text: string): HTMLElement => el('p', {}, [text]);
const TEXT_FILES = '.txt,text/plain';

/** A button that asks for files. */
function chooser(id: string, label: string, several: boolean, chosen: (files: readonly File[]) => void): HTMLElement {
  const input = el('input', { type: 'file', id: `${id}-file`, hidden: true, accept: TEXT_FILES, multiple: several });
  input.addEventListener('change', () => {
    const files = [...(input.files ?? [])];
    // The same file can be chosen again.
    input.value = '';
    if (files.length > 0) chosen(files);
  });
  return el('div', {}, [action('secondary', [label], () => {
    input.click();
  }, { id }), input]);
}

const UNREAD: { readonly [K in Unread | 'not-yours' | 'unreadable']: string } = {
  unreadable: READER['file.unreadable'],
  other: READER['file.other'],
  newer: READER['file.newer'],
  damaged: READER['file.damaged'],
  'not-yours': READER['file.not-yours'],
};

function warningText(warning: Warning): string {
  switch (warning.what) {
    case 'another-phone':
      return READER['warn.another-phone'](warning.code);
    case 'another-code':
      return READER['warn.another-code'](warning.codes.join(' and '), warning.now);
    case 'shared-phone':
      return READER['warn.shared-phone'](warning.codes.join(' and '));
    case 'began-again':
      return READER['warn.began-again'](warning.code);
    case 'out-of-order':
      return READER['warn.out-of-order'](warning.code);
    case 'changed':
      return READER['warn.changed'](warning.code, warning.entries);
    case 'no-plan':
      return READER['warn.no-plan'](warning.code, warning.entries);
    case 'unread':
    default:
      return READER['warn.unread'](warning.code, warning.entries);
  }
}

/** Opening her key, or making one. `opened` is told once it is open. */
function keyCard(ways: ReaderWays, opened: (key: OpenKey) => void): HTMLElement {
  const place = el('div', { class: 'stack' });
  const draw = (chosen: File | null, typed: string, problem: string | null): void => {
    let code = typed;
    const open = action('primary', [READER['key.open']], () => {
      const typedDigits = typedCode(code);
      if (chosen === null) return;
      if (typedDigits === null) {
        draw(chosen, code, READER['key.code.short']);
        return;
      }
      open.disabled = true;
      textIn(chosen)
        .then(async (text) => (text === null ? ({ status: 'other' } as const) : ways.openKey(text, typedDigits)))
        .then(
          (reading) => {
            if (reading === null) draw(chosen, code, READER['key.wrong']);
            else if (reading.status === 'read') {
              place.replaceChildren(line(READER['key.opened'](reading.value.id), 'info'));
              opened(reading.value);
            } else draw(null, '', UNREAD[reading.status]);
          },
          () => {
            draw(null, '', UNREAD.unreadable);
          },
        );
    }, { id: 'key-open' });
    const make = action('quiet', [READER['key.new']], () => {
      make.disabled = true;
      void ways.newKey().then((key) => {
        place.replaceChildren(...newKeyShown(key));
      });
    }, { id: 'key-new' });
    place.replaceChildren(
      paragraph(READER['key.line']),
      ...(chosen === null && problem !== null ? [line(problem, 'caution')] : []),
      chooser('key-choose', READER['key.choose'], false, ([file]) => {
        draw(file ?? null, code, null);
      }),
      ...(chosen === null
        ? [make, el('p', { class: 'muted' }, [READER['key.new.line']])]
        : [
            paragraph(chosen.name),
            field({
              id: 'key-code',
              label: READER['key.code'],
              value: typed,
              ...(problem === null ? {} : { problem }),
              inputMode: 'numeric',
              onInput: (value) => {
                code = value;
              },
            }),
            open,
          ]),
    );
  };
  draw(null, '', null);
  return card('key', READER.key, [place]);
}

/** The line for the app comes once the key file is saved: files made for a key that was lost could never be opened. */
function newKeyShown({ id, file, code, publicLine }: NewKey): readonly HTMLElement[] {
  const after = el('div', { class: 'stack' });
  return [
    paragraph(READER['key.new.code']),
    digits('new-key-code', code),
    action('primary', [READER['key.new.save']], () => {
      saveFile(`${EDITION.name}-key-${id}.txt`, file, 'text/plain');
      after.replaceChildren(paragraph(READER['key.new.public']), el('p', { class: 'public-line', id: 'new-key-public' }, [publicLine]));
    }, { id: 'new-key-save' }),
    after,
  ];
}

/** The patients' files, what does not agree between them, and the spreadsheet. */
function filesCards(key: OpenKey): readonly HTMLElement[] {
  const opened = new Map<string, StudyFile>();
  const refused: { readonly name: string; readonly why: string }[] = [];
  const shown = el('div', { class: 'stack' });
  const after = el('div', { class: 'stack' });
  const draw = (): void => {
    const files = [...opened.values()];
    const rows = files.map(({ content: { code, count, first, last, made }, sum }) =>
      row({ label: READER['file.opened'](code, inGroups(checkNumber(sum))), detail: READER['file.holds'](count, first === undefined || last === undefined ? '' : dayRange(first, last, 'en'), momentText(made, 'en')) }),
    );
    shown.replaceChildren(
      ...(rows.length === 0 ? (refused.length === 0 ? [] : [line(READER['files.none'], 'caution')]) : [list(rows)]),
      ...refused.map(({ name, why }) => line(`${name}: ${why}`, 'caution')),
    );
    const warnings = warningsOf(files);
    after.replaceChildren(
      ...(warnings.length === 0 ? [] : [card('look', READER.look, warnings.map((warning) => line(warningText(warning), 'caution')))]),
      ...(files.length === 0
        ? []
        : [
            card('table', READER.table, [
              paragraph(READER['table.line']),
              action('primary', [READER['table.save']], () => {
                saveFile(`${EDITION.name}-answers.csv`, csvText(TABLE_HEAD, tableOf(files)), 'text/csv');
              }, { id: 'table-save' }),
            ]),
          ]),
    );
  };
  const take = async (files: readonly File[]): Promise<void> => {
    refused.length = 0;
    for (const file of files) {
      const reading = await textIn(file).then(
        async (text) => (text === null ? ({ status: 'other' } as const) : key.open(text)),
        () => ({ status: 'unreadable' }) as const,
      );
      // By its sum, so a file chosen twice is there once.
      if (reading.status === 'read') opened.set(reading.value.sum, reading.value);
      else refused.push({ name: file.name, why: UNREAD[reading.status] });
    }
    draw();
  };
  return [
    card('files', READER.files, [
      el('div', { class: 'stack' }, [
        paragraph(READER['files.line']),
        chooser('files-choose', READER['files.choose'], true, (files) => {
          void take(files);
        }),
        shown,
      ]),
    ]),
    after,
  ];
}

export function drawReader(container: HTMLElement, ways: ReaderWays | null): void {
  document.title = READER.title;
  const files = el('div', { class: 'stack' });
  container.replaceChildren(
    el('main', { id: 'screen' }, [
      heading(READER.title),
      ...(ways === null
        ? [line(READER.unsupported, 'caution')]
        : [
            el('p', { class: 'muted' }, [READER.about]),
            keyCard(ways, (key) => {
              files.replaceChildren(...filesCards(key));
            }),
            files,
          ]),
    ]),
  );
}
