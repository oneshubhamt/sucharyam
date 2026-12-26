/**
 * What the screens of a programme share (PLAN §6, §9; the design of 23 Dec 2026): the day as the person has it, its
 * words, its pictures, and the pain. Nothing here writes.
 */

import { exerciseOf, planOf } from '../../app/library.ts';
import { doneOn, type GivenAnswer } from '../../app/programme.ts';
import { programmeDay, type Occurrence, type ProgrammeDay } from '../../core/programme.ts';
import type { Language } from '../../domain/choices.ts';
import type { Exercise, Words } from '../../domain/exercise.ts';
import type { Plan, PlanItem } from '../../domain/plan.ts';
import type { Saving } from '../../app/pictures.ts';
import type { FigurePlayer } from '../art/figure/player.ts';
import type { BigAnswer, DayMark, MarkNames } from '../kit/day.ts';
import { el, heading } from '../kit/dom.ts';
import { line } from '../kit/surfaces.ts';
import type { ScreenView } from './screen.ts';

/** An occurrence with the exercise its plan names. */
export interface Due extends Occurrence<GivenAnswer> {
  readonly exercise: Exercise;
}

export interface Now {
  readonly plan: Plan;
  readonly level: number;
  readonly phase: ProgrammeDay['phase'];
  readonly due: readonly Due[];
  readonly next: Due | null;
}

/** An exercise's or a plan's own words, in English where the library has no others yet. */
export const inWords = (words: Words, lang: Language): string => words[lang] ?? words.en;

/** The person's day; `null` without a programme, and `unknown` where this version of the app cannot show all of it. */
export function nowOf(view: ScreenView): Now | 'unknown' | null {
  const { programme, week, held } = view.programme;
  if (held || view.study.held) return 'unknown';
  if (programme === null) return null;
  const plan = planOf(programme.plan.id, programme.plan.version);
  if (plan === undefined || programme.level > plan.levels.length) return 'unknown';
  const day = programmeDay(plan, programme, view.today, week, view.study.setup?.operationDay);
  const found = day.phase === 'on' ? day.due.map((one) => ({ ...one, exercise: exerciseOf(one.item.exercise.id, one.item.exercise.version) })) : [];
  const due = found.filter((one): one is Due => one.exercise !== undefined);
  if (due.length < found.length) return 'unknown';
  return { plan, level: programme.level, phase: day.phase, due, next: due.find(({ answer }) => answer === null) ?? null };
}

/** Draws in place of a day this version cannot show. */
export function unknownDay(target: HTMLElement, view: ScreenView): void {
  target.append(heading(view.words['simple.day-strip']), line(view.words['day.held'], 'caution'));
}

/** Stands above an exercise until a physiotherapist has checked it (owner, 26 Dec 2026): it is shown all the same. */
export const uncheckedLine = ({ checked }: Exercise, { words }: ScreenView): readonly HTMLElement[] => (checked === null ? [el('p', { class: 'unchecked' }, [words['day.unchecked']])] : []);

export const stepsOf = ({ words, lang }: ScreenView, { steps }: Exercise): HTMLElement =>
  el('ol', { class: 'steps', 'aria-label': words['simple.day.how'] }, steps.map((one) => el('li', {}, [inWords(one, lang)])));

/** How much is asked for, such as "10 times, 3 sets"; nothing where the presentation shows no numbers. */
export function doseLine({ dose }: PlanItem, { dose: unit }: Exercise, { words, preset }: ScreenView): readonly HTMLElement[] {
  if (preset.numbers === 'none') return [];
  const each = words[`dose.${unit}`](String(dose.each));
  return [el('p', { class: 'dose num' }, [dose.sets === 1 ? each : `${each}, ${words['dose.sets'](String(dose.sets))}`])];
}

export const markNames = ({ words }: ScreenView): MarkNames => ({
  done: words['simple.done'],
  partly: words['simple.partly'],
  'not-today': words['simple.not-today'],
  next: words['simple.day-cards'],
  'to-come': words['simple.day.open'],
});

export const markOf = ({ occ, answer }: Due, next: Due | null): DayMark => answer?.state ?? (occ === next?.occ ? 'next' : 'to-come');

const figure = async (): Promise<typeof import('../art/figure/player.ts')> => import('../art/figure/player.ts');

/** The figure's own code comes when it is first shown; until then, and where it cannot be drawn, its place says what it does. */
function placed(name: string, description: string, make: (from: Awaited<ReturnType<typeof figure>>) => FigurePlayer): HTMLElement {
  const place = el('div', { class: name }, [el('p', { class: 'figure-words' }, [description])]);
  void figure().then((from) => {
    place.replaceChildren(make(from).element);
  }, () => undefined);
  return place;
}

/** Has the pictures of the whole plan put on the phone, as this person's figure does it, and says how far that is. */
export const savePictures = async ({ settings }: ScreenView, plan: Plan): Promise<Saving> => (await figure()).savePictures(settings.figure, plan);

/** One still picture of an exercise: beside its name, so it says nothing of its own. */
export const pictureOf = (view: ScreenView, exercise: Exercise): HTMLElement =>
  placed('picture-place', '', ({ figureStills }) => figureStills({ exercise, person: view.settings.figure, description: '' }, 'main'));

let playing: { readonly key: string; readonly place: HTMLElement } | null = null;

/** The exercise, moving. Drawing its screen again keeps it where it was in its movement. */
export function movingFigure(view: ScreenView, exercise: Exercise): HTMLElement {
  const { settings, words, lang } = view;
  const key = [exercise.id, exercise.version, settings.figure, lang].join(' ');
  if (playing?.key === key) return playing.place;
  const description = inWords(exercise.description, lang);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = placed('figure-place', description, ({ figurePlayer, figureStills }) => {
    const options = { exercise, person: settings.figure, description };
    return calm ? figureStills(options) : figurePlayer(options, { play: words['figure.play'], pause: words['figure.pause'] });
  });
  playing = { key, place };
  return place;
}

/** Whether the pain is asked once a day on the 0 to 10 scale (the study's patients), or after an exercise with three faces. */
export const asksDaily = (view: ScreenView): boolean => view.study.setup !== null;

/** The number of the 0 to 10 scale given today, if any. */
export const painToday = (view: ScreenView): number | null => (asksDaily(view) ? (view.programme.pain?.value ?? null) : null);

/** Whether the steps of the week are written down, which the study's setup turns on. */
export const logsSteps = (view: ScreenView): boolean => view.study.setup?.logs.includes('weekly-steps') === true;

/** What was said today that asks for the physiotherapist's message, or null: said anew, it is another. */
export function badPain(view: ScreenView, { plan }: Now): string | null {
  const pain = painToday(view);
  if (pain !== null && pain >= plan.badPain.from) return String(pain);
  const after = doneOn(view.programme.week, view.today).filter((answer) => answer.pain === 2);
  return after.length === 0 ? null : after.map(({ occ }) => occ).join(' ');
}

/** What to do when the pain is bad, in the words written for it; until they are, it says that they are not. */
export const badPainMessage = ({ lang, words }: ScreenView, plan: Plan): HTMLElement =>
  el('section', { class: 'card message', id: 'bad-pain', 'aria-labelledby': 'bad-pain-title' }, [el('h2', { id: 'bad-pain-title' }, [words['simple.pain.read']]), el('p', {}, [plan.badPain.words === null ? words['day.pain.unwritten'] : inWords(plan.badPain.words.message, lang)])]);

/** The eleven numbers, the two ends across the whole width with their words. */
export function painNumbers({ words }: ScreenView, chosen: number | null, answer: (value: number) => void): readonly BigAnswer[] {
  return Array.from({ length: 11 }, (_, value) => ({
    id: `pain-${String(value)}`,
    label: String(value),
    ...(value === 0 ? { means: words['simple.pain.none'] } : {}),
    ...(value === 10 ? { means: words['simple.pain.worst'] } : {}),
    ...(chosen === null ? {} : { chosen: value === chosen }),
    run: () => {
      answer(value);
    },
  }));
}

export const idOf = ({ item }: { readonly item: PlanItem }): string => `exercise-${item.id}`;
