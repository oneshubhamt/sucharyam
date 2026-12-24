/**
 * The day of someone on a programme, in Simple (PLAN §6; the design of 23 Dec 2026): one thing at a time. The app opens
 * on the next exercise, moving; one tap answers it, and a short stop says what was said, with the way back, and what
 * comes next. A patient of the study gives the day's pain first, so that the physiotherapist's message can come before
 * any exercise; the owner's mother may show a face after each. The whole day is one tap away (`day.ts`).
 *
 * Which of these is on the screen is kept here, not stored: opening the app begins with what is still to be done. When
 * the pain is bad, the physiotherapist's message comes first, whole, until it is read.
 */

import { recordAnswer, recordMeasure, takeBackAnswer, type Said, type Shown } from '../../app/programme.ts';
import { partlySets } from '../../core/programme.ts';
import type { SessionState } from '../../domain/exercise-session.ts';
import { action } from '../kit/controls.ts';
import { bigAnswers, calmCard, dayMarks, markShape, saidCard, type BigAnswer } from '../kit/day.ts';
import { button, el, heading } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { dayName } from '../kit/locale.ts';
import { list, row } from '../kit/surfaces.ts';
import { asksDaily, badPain, badPainMessage, doseLine, inWords, logsSteps, markNames, markOf, movingFigure, nowOf, painNumbers, painToday, pictureOf, savePictures, trialLine, unknownDay, type Due, type Now } from './programme.ts';
import type { ScreenView } from './screen.ts';

type Step =
  /** Whatever is still to be done: the pain, the next exercise, or nothing. */
  | { readonly at: 'next' }
  /** An exercise opened from the day. */
  | { readonly at: 'exercise'; readonly occ: string }
  /** What was just said of one. */
  | { readonly at: 'said'; readonly occ: string };

const NEXT: Step = { at: 'next' };

/** Whose day and which day it is about; another begins afresh. */
let about = '';
let step: Step = NEXT;
let painSkipped = false;
/** The bad pain (`badPain`) whose message has been read. */
let read: string | null = null;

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
  read = null;
}

/** Leaves the day's pain unsaid, for today. */
export function skipPain(view: ScreenView): void {
  begin(view);
  painSkipped = true;
}

/** Moves on in the same screen. */
function move(view: ScreenView, to: Step): void {
  step = to;
  view.redraw();
}

export const shownOf = ({ occ, exercise }: Due, { plan }: Now, day: ScreenView['today']): Shown => ({ occ, day, plan, exercise });

/** The way to the whole day, with its marks beside it. */
const top = (view: ScreenView, { due, next }: Now, current: Due | null): HTMLElement =>
  el('div', { class: 'day-top' }, [
    el('a', { class: 'back', id: 'my-day', href: view.href('day') }, [icon('back'), view.words['simple.day-strip']]),
    ...(due.length === 0 ? [] : [dayMarks(due.map((one) => ({ name: inWords(one.exercise.name, view.lang), mark: markOf(one, one.occ === current?.occ ? one : next) })), view.words['simple.day-strip'], markNames(view))]),
  ]);

const reach = (children: readonly HTMLElement[]): HTMLElement => el('div', { class: 'reach' }, children);

/** On to the next exercise, or to the end of the day. */
const goOnButton = (view: ScreenView, next: Due | null, first?: () => void): HTMLElement =>
  reach([action('primary big', [view.words[next === null ? 'simple.day-strip' : 'simple.day.next']], () => {
    first?.();
    move(view, NEXT);
  }, { id: 'go-on' })]);

function exerciseStep(target: HTMLElement, view: ScreenView, now: Now, due: Due): void {
  const { words, lang, canWrite } = view;
  const { exercise, item } = due;
  const answer = (state: SessionState): void => {
    step = { at: 'said', occ: due.occ };
    view.say(recordAnswer(shownOf(due, now, view.today), { state }));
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

/** The numbers of sets "did some" can mean; none where only one was asked for, or where the person is shown no numbers. */
export const setsToChoose = ({ preset }: ScreenView, { item }: Due): readonly number[] => (preset.numbers === 'none' ? [] : partlySets(item.dose));

/** "How many sets?", fewer than were asked for, and "did some" for whoever cannot recall (owner, 22 Dec 2026). */
export function setsQuestion(view: ScreenView, due: Due, choose: (did: Said['did']) => void): readonly HTMLElement[] {
  const { words } = view;
  const sets = setsToChoose(view, due);
  if (sets.length === 0) return [];
  const did = due.answer?.did;
  const answers: readonly BigAnswer[] = [
    ...sets.map((count) => ({ id: `sets-${String(count)}`, label: String(count), chosen: did?.sets === count, run: () => { choose({ sets: count }); } })),
    { id: 'sets-some', label: words['simple.partly'], wide: true as const, chosen: did === undefined, run: () => { choose(null); } },
  ];
  return [el('h2', { class: 'question' }, [words['simple.day.how-many']]), bigAnswers(words['simple.day.how-many'], answers, 'sets')];
}

const FACES = [['pain-none', 'simple.pain.none'], ['pain-some', 'simple.pain.some'], ['pain-lot', 'simple.pain.lot']] as const;

/** The three faces, for whoever is not asked for the day's pain on the scale. */
export function facesQuestion(view: ScreenView, { answer }: Due, choose: (pain: number) => void): readonly HTMLElement[] {
  if (answer === null || answer.state === 'not-today' || asksDaily(view)) return [];
  const { words } = view;
  const answers = FACES.map(([face, label], pain) => ({ id: face, label: words[label], before: icon(face), chosen: answer.pain === pain, run: () => { choose(pain); } }));
  return [el('h2', { class: 'question' }, [words['simple.pain.any']]), bigAnswers(words['simple.pain.any'], answers, 'rows')];
}

function saidStep(target: HTMLElement, view: ScreenView, now: Now, due: Due, { state, did }: NonNullable<Due['answer']>): void {
  const { words, lang } = view;
  const more = (said: Said): void => {
    view.say(recordAnswer(shownOf(due, now, view.today), said));
  };
  const next = now.due.find((one) => one.occ !== due.occ && one.answer === null) ?? null;
  const questions = [
    ...(state === 'partly' ? setsQuestion(view, due, (sets) => { more({ did: sets ?? null }); }) : []),
    ...facesQuestion(view, due, (pain) => { more({ pain }); }),
  ];
  const count = did === undefined ? '' : `: ${words['dose.sets'](String(did.sets))}`;
  target.append(
    top(view, now, due),
    // The heading comes first for a screen reader: what was said, then the way back from it.
    el('h1', { class: 'spoken', tabindex: -1 }, [`${inWords(due.exercise.name, lang)}: ${markNames(view)[state]}`]),
    saidCard({ name: inWords(due.exercise.name, lang), what: `${markNames(view)[state]}${count}`, shape: markShape(state) }, { label: words['undo.button'], run: () => {
      step = { at: 'exercise', occ: due.occ };
      view.say(takeBackAnswer({ occ: due.occ, day: view.today }));
    } }),
    ...questions,
    ...(next === null ? [] : [el('section', { class: 'next-up' }, [el('p', {}, [words['simple.day.next']]), el('p', { class: 'next-name' }, [inWords(next.exercise.name, lang)]), ...(questions.length === 0 ? [pictureOf(view, next.exercise)] : [])])]),
    goOnButton(view, next),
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
      view.say(recordMeasure('pain', value, view.today));
    }), 'numbers'),
    action('quiet', [words['simple.pain.skip']], () => {
      skipPain(view);
      move(view, NEXT);
    }, { id: 'pain-skip' }),
  );
}

function badPainStep(target: HTMLElement, view: ScreenView, now: Now, bad: string): void {
  target.append(top(view, now, null), ...trialLine(view), heading(view.words['simple.pain.today']), badPainMessage(view, now.plan), goOnButton(view, now.next, () => {
    read = bad;
  }));
}

function finished(target: HTMLElement, view: ScreenView, now: Now): void {
  const { words } = view;
  const rest = now.due.length === 0;
  target.append(
    top(view, now, null),
    ...trialLine(view),
    calmCard(heading(words[rest ? 'simple.day.rest' : 'simple.day.finished']), rest ? [words['simple.day.rest.line']] : [], rest ? 'simple' : 'check'),
    ...(badPain(view, now) !== null ? [badPainMessage(view, now.plan)] : []),
    ...(logsSteps(view) && view.programme.steps === null && view.canWrite ? [list([row({ id: 'finished-steps', label: words['simple.steps.last'], href: view.href('day') })])] : []),
  );
}

/** Draws the day into `target`, which is empty; `false` if the person has no programme. */
export function exerciseDay(target: HTMLElement, view: ScreenView): boolean {
  begin(view);
  const now = nowOf(view);
  if (now === null) return false;
  if (now === 'unknown') {
    unknownDay(target, view);
    return true;
  }
  // Without them, what can be shown is shown: each picture is asked for again when it is needed.
  void savePictures(view, now.plan).catch(() => null);
  const { words, lang, today, canWrite } = view;
  const { from } = view.programme.programme ?? { from: today };
  if (now.phase !== 'on') {
    target.append(
      top(view, now, null),
      ...trialLine(view),
      calmCard(heading(words[now.phase === 'over' ? 'simple.day.over' : 'simple.day.starts']), now.phase === 'over' ? [] : [dayName(from, lang)], 'simple'),
    );
    return true;
  }
  const at = step;
  const open = at.at === 'next' ? undefined : now.due.find(({ occ }) => occ === at.occ);
  const bad = badPain(view, now);
  if (bad !== null && bad !== read) badPainStep(target, view, now, bad);
  else if (open !== undefined && open.answer !== null && at.at === 'said') saidStep(target, view, now, open, open.answer);
  else if (open !== undefined) exerciseStep(target, view, now, open);
  else if (asksDaily(view) && painToday(view) === null && !painSkipped && canWrite) painStep(target, view, now);
  else if (now.next !== null) exerciseStep(target, view, now, now.next);
  else finished(target, view, now);
  return true;
}
