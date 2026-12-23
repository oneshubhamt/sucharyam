/**
 * The day of someone on a programme, in Simple (PLAN §6; the design of 23 Dec 2026): one thing at a time. The app opens
 * on the next exercise, moving; one tap answers it, and a short stop says what was said, with the way back, and what
 * comes next. A patient of the study gives the day's pain first, so that the physiotherapist's message can come before
 * any exercise; the owner's mother may show a face after each. The whole day is one tap away (`day.ts`).
 *
 * Which of these is on the screen is kept here, not stored: opening the app begins with what is still to be done.
 */

import { recordAnswer, recordMeasure, takeBackAnswer, type Said, type Shown } from '../../app/programme.ts';
import { partlySets } from '../../core/programme.ts';
import { RULES } from '../../core/rules.ts';
import type { SessionState } from '../../domain/exercise-session.ts';
import { action } from '../kit/controls.ts';
import { bigAnswers, calmCard, dayMarks, markShape, saidCard, type BigAnswer } from '../kit/day.ts';
import { button, el, focusHeading, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { dayName } from '../kit/locale.ts';
import { list, row } from '../kit/surfaces.ts';
import { asksDaily, badPainMessage, doseLine, inWords, logsSteps, markNames, markOf, movingFigure, nowOf, painIsBad, painNumbers, painToday, pictureOf, trialLine, unknownDay, type Due, type Now } from './programme.ts';
import type { ScreenView } from './screen.ts';

type Step =
  /** Whatever is still to be done: the pain, the next exercise, or nothing. */
  | { readonly at: 'next' }
  /** An exercise opened from the day. */
  | { readonly at: 'exercise'; readonly occ: string }
  /** What was just said of one; `said` until it is stored. */
  | { readonly at: 'said'; readonly occ: string; readonly said: Said }
  | { readonly at: 'bad pain' };

const NEXT: Step = { at: 'next' };

/** Whose day and which day it is about; another begins afresh. */
let about = '';
let step: Step = NEXT;
let painSkipped = false;
let shown: { readonly target: HTMLElement; readonly view: ScreenView } | null = null;
let settling: ReturnType<typeof setTimeout> | undefined;

/** Goes to an exercise of the day, for the list of the day. */
export function openExercise(view: ScreenView, occ: string): void {
  begin(view);
  step = { at: 'exercise', occ };
  view.go('today');
}

/** Goes on with what is still to be done. */
export function goOn(view: ScreenView): void {
  step = NEXT;
  view.go('today');
}

function begin({ profile, today }: ScreenView): void {
  const now = `${profile.id} ${today}`;
  if (now === about) return;
  about = now;
  step = NEXT;
  painSkipped = false;
}

/** Passes over taps for a moment, so that the second of a double tap answers nothing that has just come. */
export function settle(target: HTMLElement): void {
  target.classList.add('settling');
  clearTimeout(settling);
  settling = setTimeout(() => {
    target.classList.remove('settling');
  }, RULES.settleSeconds * 1000);
}

/** Moves on in the same screen: drawn at once, from its heading, before anything is saved. */
function move(to: Step): void {
  step = to;
  if (shown === null) return;
  const { target, view } = shown;
  target.replaceChildren();
  exerciseDay(target, view);
  window.scrollTo(0, 0);
  focusHeading(target);
  settle(target);
}

export const shownOf = ({ occ, exercise }: Due, { plan }: Now, day: ScreenView['today']): Shown => ({ occ, day, plan, exercise });

function say(view: ScreenView, now: Now, due: Due, said: Said): void {
  move({ at: 'said', occ: due.occ, said });
  void view.act(null, recordAnswer(shownOf(due, now, view.today), said)).then((saved) => {
    // Not saved, which the foot of the screen says: the exercise is asked about again.
    if (!saved && step.at === 'said' && step.occ === due.occ) move({ at: 'exercise', occ: due.occ });
  });
}

/** The way to the whole day, with its marks beside it. */
const top = (view: ScreenView, { due, next }: Now, current: Due | null): HTMLElement =>
  el('div', { class: 'day-top' }, [
    el('a', { class: 'back', id: 'my-day', href: view.href('day') }, [icon('back'), view.words['simple.day-strip']]),
    dayMarks(due.map((one) => ({ name: inWords(one.exercise.name, view.lang), mark: markOf(one, one.occ === current?.occ ? one : next) })), view.words['simple.day-strip'], markNames(view)),
  ]);

const reach = (children: readonly HTMLElement[]): HTMLElement => el('div', { class: 'reach' }, children);

const goOnButton = (label: string): HTMLElement =>
  reach([action('primary big', [label], () => {
    move(NEXT);
  }, { id: 'go-on' })]);

function exerciseStep(target: HTMLElement, view: ScreenView, now: Now, due: Due): void {
  const { words, lang, canWrite } = view;
  const { exercise, item } = due;
  const answer = (state: SessionState): void => {
    say(view, now, due, { state });
  };
  const small = (state: 'partly' | 'not-today'): HTMLElement =>
    button({ class: 'button', id: `answer-${state}` }, [markShape(state), markNames(view)[state]], () => {
      answer(state);
    });
  target.append(
    top(view, now, due),
    ...trialLine(view),
    heading(inWords(exercise.name, lang)),
    ...doseLine(item, exercise, view),
    movingFigure(view, exercise),
    el('ol', { class: 'steps', 'aria-label': words['simple.day.how'] }, exercise.steps.map((one) => el('li', {}, [inWords(one, lang)]))),
  );
  if (!canWrite) return;
  target.append(
    reach([
      // Read aloud: to the eye, the three answers say it by themselves, and the room goes to the steps.
      el('h2', { class: 'spoken' }, [words['simple.day.did']]),
      action('primary', [markShape('done'), words['simple.done']], () => {
        answer('done');
      }, { id: 'answer-done' }),
      el('div', { class: 'two' }, [small('partly'), small('not-today')]),
    ]),
  );
}

/** "How many sets?", fewer than were asked for, and "did some" for whoever cannot recall (owner, 22 Dec 2026). */
export function setsQuestion(view: ScreenView, due: Due, said: Pick<Said, 'did'>, choose: (did: Said['did']) => void): readonly HTMLElement[] {
  const { words } = view;
  const sets = partlySets(due.item.dose);
  if (sets.length === 0) return [];
  const answers: readonly BigAnswer[] = [
    ...sets.map((count) => ({ id: `sets-${String(count)}`, label: String(count), chosen: said.did?.sets === count, run: () => { choose({ sets: count }); } })),
    { id: 'sets-some', label: words['simple.partly'], wide: true as const, chosen: said.did === undefined, run: () => { choose(undefined); } },
  ];
  return [el('h2', { class: 'question' }, [words['simple.day.how-many']]), bigAnswers(words['simple.day.how-many'], answers, 'sets')];
}

const FACES = [['pain-none', 'simple.pain.none'], ['pain-some', 'simple.pain.some'], ['pain-lot', 'simple.pain.lot']] as const;

function facesQuestion(view: ScreenView, said: Said, choose: (pain: number) => void): readonly HTMLElement[] {
  const { words } = view;
  const answers = FACES.map(([face, label], pain) => ({ id: face, label: words[label], before: icon(face), chosen: said.pain === pain, run: () => { choose(pain); } }));
  return [el('h2', { class: 'question' }, [words['simple.pain.any']]), bigAnswers(words['simple.pain.any'], answers, 'rows')];
}

function saidStep(target: HTMLElement, view: ScreenView, now: Now, due: Due, first: Said): void {
  const { words, lang } = view;
  const said: Said = due.answer === null ? first : { state: due.answer.state, ...(due.answer.did === undefined ? {} : { did: { sets: due.answer.did.sets } }), ...(due.answer.pain === undefined ? {} : { pain: due.answer.pain }) };
  const again = (more: Said): void => {
    void view.act(null, recordAnswer(shownOf(due, now, view.today), more));
  };
  const next = now.due.find((one) => one.occ !== due.occ && one.answer === null) ?? null;
  const count = said.did === undefined ? '' : `: ${words['dose.sets'](String(said.did.sets))}`;
  target.append(
    top(view, now, due),
    // The heading comes first for a screen reader: what was said, then the way back from it.
    el('h1', { class: 'spoken', tabindex: -1 }, [`${inWords(due.exercise.name, lang)}: ${markNames(view)[said.state]}`]),
    saidCard({ name: inWords(due.exercise.name, lang), what: `${markNames(view)[said.state]}${count}`, shape: markShape(said.state) }, { label: words['undo.button'], run: () => {
      void view.act(null, takeBackAnswer({ occ: due.occ, day: view.today }));
      move({ at: 'exercise', occ: due.occ });
    } }),
    ...(said.state === 'partly' ? setsQuestion(view, due, said, (did) => { again({ state: 'partly', ...(did === undefined ? {} : { did }), ...(said.pain === undefined ? {} : { pain: said.pain }) }); }) : []),
    ...(said.state === 'not-today' || asksDaily(view) ? [] : facesQuestion(view, said, (pain) => { again({ ...said, pain }); })),
    ...(said.pain === 2 ? [badPainMessage(view, now.plan)] : []),
    ...(next === null ? [] : [el('section', { class: 'next-up' }, [el('p', {}, [words['simple.day.next']]), el('p', { class: 'next-name' }, [inWords(next.exercise.name, lang)]), pictureOf(view, next.exercise)])]),
    goOnButton(next === null ? words['simple.day-strip'] : words['simple.day.next']),
  );
}

function painStep(target: HTMLElement, view: ScreenView, now: Now): void {
  const { words } = view;
  target.append(
    top(view, now, null),
    ...trialLine(view),
    ...(now.due.length === 0 ? [calmCard(words['simple.day.rest'], [words['simple.day.rest.line']], 'simple')] : []),
    heading(words['simple.pain.ask']),
    bigAnswers(words['simple.pain.ask'], painNumbers(view, null, (value) => {
      void view.act(null, recordMeasure('pain', value, view.today));
      move(value >= now.plan.badPain.from ? { at: 'bad pain' } : NEXT);
    }), 'numbers'),
    action('quiet', [words['simple.pain.skip']], () => {
      painSkipped = true;
      move(NEXT);
    }, { id: 'pain-skip' }),
  );
}

function badPainStep(target: HTMLElement, view: ScreenView, now: Now): void {
  target.append(top(view, now, null), heading(view.words['simple.pain.today']), badPainMessage(view, now.plan), goOnButton(view.words['simple.day-strip']));
}

function finished(target: HTMLElement, view: ScreenView, now: Now): void {
  const { words } = view;
  const rest = now.due.length === 0;
  target.append(
    top(view, now, null),
    ...trialLine(view),
    calmCard(heading(words[rest ? 'simple.day.rest' : 'simple.day.finished']), rest ? [words['simple.day.rest.line']] : [], 'simple'),
    ...(painIsBad(view, now) ? [badPainMessage(view, now.plan)] : []),
    ...(logsSteps(view) && view.programme.steps === null && view.canWrite ? [list([row({ id: 'finished-steps', label: words['simple.steps.last'], href: view.href('day') })])] : []),
  );
}

/** Draws the day into `target`, which is empty; `false` if the person has no programme. */
export function exerciseDay(target: HTMLElement, view: ScreenView): boolean {
  shown = { target, view };
  begin(view);
  const now = nowOf(view);
  if (now === null) return false;
  if (now === 'unknown') {
    unknownDay(target, view);
    return true;
  }
  const { words, lang, today } = view;
  const { from } = view.programme.programme ?? { from: today };
  if (now.phase !== 'on') {
    target.append(
      heading(words['simple.day-strip']),
      ...trialLine(view),
      now.phase === 'over' ? calmCard(words['simple.day.over'], [], 'simple') : calmCard(words['simple.day.starts'], [dayName(from, lang)], 'simple'),
    );
    return true;
  }
  const at = step;
  const open = at.at === 'exercise' || at.at === 'said' ? now.due.find(({ occ }) => occ === at.occ) : undefined;
  if (at.at === 'bad pain') badPainStep(target, view, now);
  else if (at.at === 'said' && open !== undefined) saidStep(target, view, now, open, at.said);
  else if (open !== undefined) exerciseStep(target, view, now, open);
  else if (asksDaily(view) && painToday(view) === null && !painSkipped && view.canWrite) painStep(target, view, now);
  else if (now.next !== null) exerciseStep(target, view, now, now.next);
  else finished(target, view, now);
  return true;
}
