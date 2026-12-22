/**
 * An exercise as a moving picture (PLAN §10): the figure repeats it until paused. It rests while it is off
 * the screen, and for whoever asks for less motion it is the key poses side by side, still.
 */

import { momentOf, frameAt, planMotion, type Frame, type Plan } from '../../core/motion/skeleton.ts';
import { viewBetween } from '../../core/motion/camera.ts';
import { reversed } from '../../core/motion/space.ts';
import type { Exercise } from '../../domain/exercise.ts';
import { EFFORTS, type Body, type View } from '../../domain/figure.ts';
import { button, el } from '../kit/dom.ts';
import { icon } from '../kit/icons.ts';
import { simpleDrawing, type SimpleDrawing } from './simple-drawing.ts';
import type { Highlights } from './view.ts';

export interface PlayerWords {
  /** What the figure is doing, in one sentence. */
  readonly description: string;
  readonly play: string;
  readonly pause: string;
}

export interface PlayerOptions {
  readonly exercise: Exercise;
  readonly body: Body;
  readonly words: PlayerWords;
  /** Whether motion is asked to be reduced. */
  readonly still: boolean;
  /** Where the camera starts, to travel to the exercise's own view as it begins: one continuous shot. */
  readonly from?: View;
}

export interface ExercisePlayer {
  readonly element: HTMLElement;
  /** Shows a moment of the movement, in seconds from its start, and stays there. */
  showAt(seconds: number): void;
  /** Ends it for good, when its screen goes. */
  close(): void;
}

/** Seconds the camera takes to reach the exercise's own view. */
const CAMERA_SECONDS = 1.2;

export function highlightsOf(exercise: Exercise): Highlights {
  return Object.fromEntries(reversed(EFFORTS).flatMap((effort) => exercise.muscles[effort].map((muscle) => [muscle, effort])));
}

function drawingOf(plan: Plan, exercise: Exercise, label: string, views?: readonly View[]): SimpleDrawing {
  const keyFrames = plan.timeline.stops.map(({ from }): Frame => frameAt(plan, from));
  const first = keyFrames[0] ?? frameAt(plan, 0);
  const drawing = simpleDrawing(first, label);
  drawing.setCamera(exercise.motion.view);
  drawing.setHighlights(highlightsOf(exercise));
  drawing.setProps(exercise.motion.props.map((prop) => ({ prop, usedBy: keyFrames[prop.satOnAt] ?? first })));
  drawing.fit(keyFrames, views);
  return drawing;
}

/** The key poses that explain an exercise, side by side: one picture, with one description. */
export function exerciseStills(exercise: Exercise, body: Body, label: string): HTMLElement {
  const plan = planMotion(exercise.motion, body);
  const drawing = drawingOf(plan, exercise, label);
  const pictures = exercise.motion.stills.map((key) => {
    drawing.setPose(frameAt(plan, momentOf(plan, key)));
    drawing.draw();
    const still = drawing.still();
    still.removeAttribute('role');
    still.removeAttribute('aria-label');
    still.setAttribute('aria-hidden', 'true');
    return still;
  });
  return el('div', { class: 'figure-stills', role: 'img', 'aria-label': label }, pictures);
}

export function exercisePlayer({ exercise, body, words, still, from }: PlayerOptions): ExercisePlayer {
  if (still) return { element: exerciseStills(exercise, body, words.description), showAt: () => undefined, close: () => undefined };
  const plan = planMotion(exercise.motion, body);
  const { view } = exercise.motion;
  const drawing = drawingOf(plan, exercise, words.description, from === undefined ? undefined : [from, view]);
  let playing = true;
  let onScreen = true;
  let request = 0;
  let last: number | undefined;
  let seconds = 0;

  const show = (): void => {
    drawing.setPose(frameAt(plan, seconds));
    if (from !== undefined) drawing.setCamera(viewBetween(from, view, seconds / CAMERA_SECONDS));
    drawing.draw();
  };
  const step = (now: number): void => {
    // After a pause, or a moment when the phone was busy, it goes on from where it was.
    seconds += last === undefined ? 0 : Math.min(0.1, (now - last) / 1000);
    last = now;
    show();
    request = requestAnimationFrame(step);
  };
  const run = (): void => {
    cancelAnimationFrame(request);
    last = undefined;
    if (playing && onScreen) request = requestAnimationFrame(step);
  };
  const toggle = button({ class: 'button quiet icon-only figure-toggle' }, [], () => {
    playing = !playing;
    say();
    run();
  });
  const say = (): void => {
    toggle.setAttribute('aria-label', playing ? words.pause : words.play);
    toggle.replaceChildren(icon(playing ? 'pause' : 'play'));
  };
  const watcher = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? true;
    run();
  });
  const element = el('div', { class: 'figure-player' }, [drawing.element, toggle]);
  say();
  show();
  watcher.observe(element);
  return {
    element,
    showAt: (at) => {
      playing = false;
      seconds = at;
      say();
      run();
      show();
    },
    close: () => {
      playing = false;
      cancelAnimationFrame(request);
      watcher.disconnect();
    },
  };
}
