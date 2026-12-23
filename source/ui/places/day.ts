/**
 * My day (PLAN §6): everything of the day in one list, in Simple. A thing still to be done opens; one already answered
 * can be answered again, or taken back, on a page of its own with every answer in sight. Below them the day's pain,
 * where it is asked, last week's steps, where they are written down, and the level.
 */

import { canBe, recordAnswer, recordMeasure, takeBackAnswer, type Said } from '../../app/programme.ts';
import { lastWeek } from '../../core/programme.ts';
import { typedWhole } from '../../core/typed.ts';
import { SESSION_STATES } from '../../domain/exercise-session.ts';
import { action, field } from '../kit/controls.ts';
import { bigAnswers, dayList, markShape } from '../kit/day.ts';
import { button, el, focusHeading, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { dayName, dayRange, localeOf } from '../kit/locale.ts';
import { list, row } from '../kit/surfaces.ts';
import { goOn, openExercise, setsQuestion, settle, shownOf } from './exercise-day.ts';
import { asksDaily, badPainMessage, idOf, inWords, logsSteps, markNames, markOf, nowOf, painIsBad, painNumbers, painToday, pictureOf, trialLine, unknownDay, type Due, type Now } from './programme.ts';
import type { Screen, ScreenView } from './screen.ts';

/** What is being answered again: an occurrence, the day's pain or last week's steps, as far as they are typed; and the day it is of. */
let changing: { readonly of: string; readonly on: string; readonly typed?: string } | null = null;

const back = (view: ScreenView, close: () => void): HTMLElement => button({ class: 'back', id: 'day-back' }, [icon('back'), view.words['simple.day-strip']], close);

function changeAnswer(target: HTMLElement, view: ScreenView, now: Now, due: Due, close: () => void): void {
  const { words, lang } = view;
  const { answer } = due;
  const say = (said: Said): void => {
    void view.act(null, recordAnswer(shownOf(due, now, view.today), { ...said, ...(answer?.pain === undefined ? {} : { pain: answer.pain }) }));
  };
  target.append(
    back(view, close),
    heading(words['simple.day.change.ask']),
    el('p', { class: 'of-what' }, [el('span', { class: 'thumb', 'aria-hidden': 'true' }, [pictureOf(view, due.exercise)]), inWords(due.exercise.name, lang)]),
    bigAnswers(words['simple.day.change.ask'], [
      ...SESSION_STATES.map((state) => ({
        id: `change-${state}`,
        label: markNames(view)[state],
        before: markShape(state),
        chosen: answer?.state === state,
        ...(answer?.state === state ? { means: words['simple.day.chosen'] } : {}),
        run: () => {
          if (state !== answer?.state) say({ state });
          // With "did some", how many sets is asked below.
          if (state !== 'partly') close();
        },
      })),
      {
        id: 'change-open',
        label: words['simple.day.open'],
        before: markShape('to-come'),
        chosen: false,
        run: () => {
          void view.act(null, takeBackAnswer({ occ: due.occ, day: view.today }));
          close();
        },
      },
    ], 'rows'),
    ...(answer?.state === 'partly' ? setsQuestion(view, due, answer.did === undefined ? {} : { did: { sets: answer.did.sets } }, (did) => {
      say({ state: 'partly', ...(did === undefined ? {} : { did }) });
      close();
    }) : []),
  );
}

function changePain(target: HTMLElement, view: ScreenView, close: () => void): void {
  const { words } = view;
  target.append(
    back(view, close),
    heading(words['simple.pain.ask']),
    bigAnswers(words['simple.pain.ask'], painNumbers(view, painToday(view), (value) => {
      void view.act(null, recordMeasure('pain', value, view.today));
      close();
    }), 'numbers'),
  );
}

function changeSteps(target: HTMLElement, view: ScreenView, close: () => void): void {
  const { words, lang, today } = view;
  const { first, last } = lastWeek(today);
  const draw = (problem?: string): void => {
    target.replaceChildren(
      back(view, close),
      heading(words['simple.steps.last']),
      field({
        id: 'steps-field',
        label: dayRange(first, last, lang),
        value: changing?.typed ?? String(view.programme.steps?.value ?? ''),
        ...(problem === undefined ? {} : { problem }),
        inputMode: 'numeric',
        onInput: (typed) => {
          if (changing !== null) changing = { ...changing, typed };
        },
      }),
      action('primary big', [words['setup.save']], () => {
        const value = typedWhole(changing?.typed ?? String(view.programme.steps?.value ?? ''));
        if (value === null || !canBe('weekly-steps', value)) {
          draw(words['day.steps.wrong']);
          document.getElementById('steps-field')?.focus();
          return;
        }
        void view.act(null, recordMeasure('weekly-steps', value, last));
        close();
      }, { id: 'steps-save' }),
    );
  };
  draw();
}

function wholeDay(target: HTMLElement, view: ScreenView, now: Now, open: (of: string) => void): void {
  const { words, lang, canWrite, today } = view;
  const [pain, steps] = [painToday(view), view.programme.steps];
  const rows = [
    ...(asksDaily(view) && canWrite ? [row({ id: 'day-pain', label: words['simple.pain.today'], ...(pain === null ? {} : { value: String(pain) }), onSelect: () => { open('pain'); } })] : []),
    ...(logsSteps(view) && canWrite ? [row({ id: 'day-steps', label: words['simple.steps.last'], ...(steps === null ? {} : { value: new Intl.NumberFormat(localeOf(lang)).format(steps.value) }), onSelect: () => { open('steps'); } })] : []),
    ...(now.plan.levels.length > 1 ? [row({ id: 'day-level', label: words['day.level'](String(now.level)), href: view.href('level') })] : []),
  ];
  target.append(
    heading(words['simple.day-strip']),
    el('div', { class: 'day-date' }, [el('p', {}, [dayName(today, lang)])]),
    ...trialLine(view),
    ...(painIsBad(view, now) ? [badPainMessage(view, now.plan)] : []),
    ...(now.phase === 'on' && now.due.length === 0 ? [el('p', { class: 'muted' }, [words['simple.day.rest.line']])] : []),
    dayList(now.due.map((due) => {
      const change = due.answer !== null && canWrite;
      return {
        id: idOf(due),
        name: inWords(due.exercise.name, lang),
        mark: markOf(due, now.next),
        picture: pictureOf(view, due.exercise),
        ...(change ? { change: words['simple.day.change'] } : {}),
        onSelect: () => {
          if (change) open(due.occ);
          else openExercise(view, due.occ);
        },
      };
    }), markNames(view)),
    ...(rows.length === 0 ? [] : [list(rows)]),
    ...(now.next === null ? [] : [el('div', { class: 'reach' }, [action('primary big', [words['simple.day.next']], () => { goOn(view); }, { id: 'go-on' })])]),
  );
}

export const day: Screen = {
  render(target, view) {
    const now = nowOf(view);
    if (now === 'unknown') {
      unknownDay(target, view);
      return;
    }
    if (now === null) {
      view.go('today');
      return;
    }
    if (changing?.on !== view.today) changing = null;
    const turn = (of: string | null): void => {
      changing = of === null ? null : { of, on: view.today };
      target.replaceChildren();
      day.render(target, view);
      window.scrollTo(0, 0);
      focusHeading(target);
      settle(target);
    };
    const close = (): void => {
      turn(null);
    };
    const due = now.due.find(({ occ, answer }) => occ === changing?.of && answer !== null);
    if (due !== undefined) changeAnswer(target, view, now, due, close);
    else if (changing?.of === 'pain') changePain(target, view, close);
    else if (changing?.of === 'steps') changeSteps(target, view, close);
    else wholeDay(target, view, now, turn);
  },
};
