/**
 * Set up for someone else (PLAN §5; STATUS, package S.1), behind the For family door: the study's own
 * fields on a patient's phone (RESEARCH §2). The study code, the operation date if the exercises are
 * timed to it, and which optional logs are on. The language and the text size are in settings, one step
 * back; the plan and the reminders join with the packages that bring them (S.2a and S.2b).
 *
 * Once saved it is shown to be read over, with one big way on: hand over the phone, which closes the door. Before
 * that it asks two things encryption cannot give (SECURITY §3): that the phone has a screen lock, and that the app
 * was opened from its icon. Neither is stored: they are for whoever is holding the phone now.
 *
 * What is being typed is kept here, not stored, until it is saved: drawing the screen again (another tab,
 * a failed save) never loses it. It goes when the setup it began from has changed, or on Back.
 */

import { OPTIONAL_LOGS, removeStudySetup, saveStudySetup } from '../../app/study.ts';
import { checkStudyDraft, operationBounds, type StudyDraft, type StudyField } from '../../core/study.ts';
import type { StudySetupEntry } from '../../domain/study-setup.ts';
import type { IsoDay } from '../../domain/time.ts';
import { action, field, toggle } from '../kit/controls.ts';
import { button, el, focusHeading, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { fullDate } from '../kit/locale.ts';
import { card, line, list, row } from '../kit/surfaces.ts';
import type { TextKey } from '../kit/words/words.ts';
import type { Screen, ScreenView } from './screen.ts';

/** Each optional log's name; a log `content/` adds without one does not compile. */
const LOG_NAMES: { readonly [K in (typeof OPTIONAL_LOGS)[number]]: TextKey } = { 'weekly-steps': 'log.weekly-steps' };

interface Editing {
  /** The setup it began from, as `whose id and version`; a change to that ends the editing. */
  readonly from: string;
  readonly draft: StudyDraft;
  readonly wrong: readonly StudyField[];
}

let editing: Editing | null = null;

/** What must be so before the phone is handed over, each asked with a switch. */
const HANDOVER_CHECKS = ['lock', 'icon'] as const;
type HandoverCheck = (typeof HANDOVER_CHECKS)[number];

interface Handover {
  /** The setup it is about; another one is asked about afresh. */
  readonly from: string;
  readonly on: readonly HandoverCheck[];
  /** Whether handing over was tried with something still off: what is off is then marked. */
  readonly tried: boolean;
}

let handover: Handover | null = null;

/** Whether the app runs from its icon, as far as the browser says (`standalone` is Safari's own word for it). */
function openedFromIcon(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || Reflect.get(navigator, 'standalone') === true;
}

function versionOf(view: ScreenView): string {
  const { setup } = view.study;
  return `${view.profile.id} ${setup === null ? '' : `${setup.id} ${setup.at} ${JSON.stringify(setup.rev)}`}`;
}

function begin(view: ScreenView): Editing {
  const { setup } = view.study;
  const draft = setup === null ? { code: '', operationDay: '', logs: [] } : { code: setup.code, operationDay: setup.operationDay ?? '', logs: setup.logs };
  return { from: versionOf(view), draft, wrong: [] };
}

function change(part: Partial<StudyDraft>): void {
  if (editing !== null) editing = { ...editing, draft: { ...editing.draft, ...part } };
}

function form(view: ScreenView, now: Editing, redraw: () => void): HTMLElement {
  const { words } = view;
  const bounds = operationBounds(view.today);
  const save = (): void => {
    const { draft } = editing ?? now;
    const checked = checkStudyDraft(draft, view.today);
    if (!checked.ok) {
      editing = { from: now.from, draft, wrong: checked.wrong };
      redraw();
      document.getElementById(checked.wrong[0] === 'code' ? 'study-code' : 'operation-day')?.focus();
      return;
    }
    void view.act('undo.setup', saveStudySetup(checked.setup));
  };
  return card('study', words['setup.study'], [
    field({
      id: 'study-code',
      label: words['setup.code'],
      value: now.draft.code,
      hint: words['setup.code.hint'],
      ...(now.wrong.includes('code') ? { problem: words['setup.code.wrong'] } : {}),
      capitals: true,
      onInput: (code) => {
        change({ code });
      },
    }),
    field({
      id: 'operation-day',
      label: words['setup.operation'],
      value: now.draft.operationDay,
      hint: words['setup.operation.hint'],
      ...(now.wrong.includes('operationDay') ? { problem: words['setup.operation.wrong'] } : {}),
      type: 'date',
      min: bounds.first,
      max: bounds.last,
      onInput: (operationDay) => {
        change({ operationDay });
      },
    }),
    el('div', { class: 'field', role: 'group', 'aria-labelledby': 'study-logs' }, [
      el('p', { class: 'label', id: 'study-logs' }, [words['setup.logs']]),
      ...OPTIONAL_LOGS.map((log) =>
        toggle({
          id: `log-${log}`,
          label: words[LOG_NAMES[log]],
          on: now.draft.logs.includes(log),
          onChange: (on) => {
            const logs = (editing ?? now).draft.logs.filter((one) => one !== log);
            change({ logs: on ? [...logs, log] : logs });
            redraw();
          },
        }),
      ),
    ]),
    action('primary', [words['setup.save']], save, { id: 'setup-save' }),
  ]);
}

/** The two questions, and the big way on, which opens the patient's day once both are answered yes. */
function handingOver(view: ScreenView, redraw: () => void): readonly HTMLElement[] {
  const { words } = view;
  const from = versionOf(view);
  if (handover?.from !== from) handover = { from, on: openedFromIcon() ? ['icon'] : [], tried: false };
  const { on, tried } = handover;
  const off = HANDOVER_CHECKS.filter((check) => !on.includes(check));
  const go = el('a', { class: 'button primary big', id: 'setup-handover', href: view.href('today') }, [words['setup.handover']]);
  go.addEventListener('click', (event) => {
    const [first] = off;
    if (first === undefined) {
      handover = null;
      return;
    }
    event.preventDefault();
    handover = { from, on, tried: true };
    redraw();
    document.getElementById(`handover-${first}`)?.focus();
  });
  return [
    card('handover', words['setup.before'], HANDOVER_CHECKS.map((check) => {
      const isOn = on.includes(check);
      const why = `handover-${check}-why`;
      const control = toggle({
        id: `handover-${check}`,
        label: words[`setup.${check}`],
        on: isOn,
        onChange: (next) => {
          handover = { from, on: next ? [...on, check] : on.filter((one) => one !== check), tried };
          redraw();
        },
      });
      control.setAttribute('aria-describedby', why);
      const reason = words[`setup.${check}.why`];
      return el('div', { class: 'field' }, [
        control,
        tried && !isOn ? el('p', { class: 'wrong', id: why }, [icon('info'), el('span', {}, [reason])]) : el('p', { class: 'hint', id: why }, [reason]),
      ]);
    })),
    go,
  ];
}

function saved(view: ScreenView, setup: StudySetupEntry, edit: () => void, redraw: () => void): readonly HTMLElement[] {
  const { words } = view;
  const day: IsoDay | undefined = setup.operationDay;
  const logs = OPTIONAL_LOGS.filter((log) => setup.logs.includes(log)).map((log) => words[LOG_NAMES[log]]);
  const rows = list([
    row({ label: words['setup.code'], value: setup.code }),
    row({ label: words['setup.operation'], value: day === undefined ? words['setup.none'] : fullDate(day, view.lang) }),
    row({ label: words['setup.logs'], value: logs.length === 0 ? words['setup.none'] : logs.join(', ') }),
  ]);
  rows.id = 'study-saved';
  rows.classList.add('facts');
  return [
    el('h2', {}, [words['setup.study']]),
    rows,
    ...(view.canWrite
      ? [
          ...handingOver(view, redraw),
          el('div', { class: 'row-of-actions' }, [
            action('secondary', [words['setup.change']], edit, { id: 'setup-change' }),
            action('quiet', [words['setup.remove']], () => {
              void view.act('undo.setup-removed', removeStudySetup());
            }, { id: 'setup-remove' }),
          ]),
        ]
      : []),
  ];
}

export const setup: Screen = {
  render(target, view) {
    const { words } = view;
    const draw = (): void => {
      if (editing?.from !== versionOf(view)) editing = null;
      const stored = view.study.setup;
      const back = button({ class: 'back', id: 'setup-back' }, [words['settings.back']], () => {
        // Back from changing a saved setup returns to it; otherwise to settings.
        const wasEditing = editing !== null && stored !== null;
        editing = null;
        handover = null;
        if (wasEditing) {
          draw();
          focusHeading(target);
        } else {
          view.go('settings');
        }
      });
      const body: HTMLElement[] = [];
      if (view.study.held) {
        body.push(line(words['setup.held'], 'caution'));
      } else {
        if (!view.canWrite) body.push(line(words['settings.readOnly'], 'caution'));
        if (stored !== null && editing === null) {
          body.push(
            ...saved(view, stored, () => {
              editing = begin(view);
              draw();
              document.getElementById('study-code')?.focus();
            }, redraw),
          );
        } else if (view.canWrite) {
          editing ??= begin(view);
          body.push(form(view, editing, redraw));
        }
      }
      target.replaceChildren(back, heading(words['setup.title']), ...body);
    };
    const redraw = (): void => {
      const focused = document.activeElement?.id ?? '';
      draw();
      if (focused !== '') document.getElementById(focused)?.focus();
    };
    draw();
  },
};
