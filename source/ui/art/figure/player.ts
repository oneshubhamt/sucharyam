/**
 * An exercise done by one of the figure's people (PLAN §10): it repeats until paused, rests while it is off
 * the screen, and can be turned and brought nearer (`hold-camera.ts`). For whoever asks for less motion it
 * is the moments that explain it, side by side, still; where the browser cannot draw it, the same moments drawn
 * beforehand. Until it is there its description stands in its place.
 */

import { faceOf, personFor, savePictures as saveFor, showingOf, stillsOf } from '../../../app/people.ts';
import type { Saving } from '../../../app/pictures.ts';
import { ease, framed, framedBy, homeOf, pictured, type Camera, type Framing } from '../../../core/motion/camera.ts';
import { meshOf } from '../../../core/motion/furniture.ts';
import { posePerson, type BodyPart, type Person } from '../../../core/motion/person.ts';
import { momentAt, readTrack } from '../../../core/motion/showing.ts';
import { paceAfter, type Pace } from '../../../core/motion/pace.ts';
import { jointAt } from '../../../core/motion/skeleton.ts';
import { shoesOf } from '../../../core/motion/shoes.ts';
import { add, mix, type Vec } from '../../../core/motion/space.ts';
import type { Exercise } from '../../../domain/exercise.ts';
import type { PersonId } from '../../../domain/figure-person.ts';
import type { Plan } from '../../../domain/plan.ts';
import type { View } from '../../../domain/figure.ts';
import type { Cue, Pull, Showing } from '../../../domain/figure-showing.ts';
import type { MuscleId } from '../../../domain/muscles.ts';
import { button, el } from '../../kit/dom.ts';
import { icon } from '../../kit/icons.ts';
import type { Working } from './glow.ts';
import { holdCamera, type HeldCamera } from './hold-camera.ts';
import { LANE } from './lanes.ts';
import { lookOf, type Look } from './looks.ts';
import type { Piece } from './painter.ts';
import { canDrawFigure, drawOn } from './studio.ts';

export interface FigureOptions {
  readonly exercise: Exercise;
  readonly person: PersonId;
  /** What the figure is doing, in one sentence; empty for a picture beside its own name, which says nothing more. */
  readonly description: string;
  /** Shown as in a mirror, so the other leg works. */
  readonly mirrored?: boolean;
}

export interface PlayerWords {
  readonly play: string;
  readonly pause: string;
}

export interface FigurePlayer {
  readonly element: HTMLElement;
  /** Ends it for good, when its screen goes. */
  close(): void;
}

/** How much of the full colour the muscles that help are given. */
const HELP = 0.55;
/** The most dots across each of the page's own pixels: more cost time and show nothing more. Softer, on a slow phone, there are a quarter of them. */
const SHARPEST = { full: 2, softer: 1 } as const;
/** The longest a moment may last, in seconds, so that a phone that was busy goes on from where it was. */
const LONGEST_STEP = 0.1;
/** Brought this near by hand, the whole picture shows what the nearer one would. */
const NEAR_ENOUGH = 1.6;
/** The nearer picture never looks from below this, in degrees. */
const LOWEST_NEAR = 4;
/** Lengths are in the page's own pixels. */
interface ArrowLook {
  readonly colour: string;
  readonly round: string;
  /** The line, and the light round it. */
  readonly wide: number;
  readonly roundWide: number;
  readonly shortest: number;
  readonly head: number;
  /** How strongly it shows at its strongest. */
  readonly most: number;
  readonly bothWays?: true;
}
/** The way something moves. */
const CUE: ArrowLook = { colour: '#0f6b5c', round: '#fbf9f5', wide: 3.6, roundWide: 7.5, shortest: 26, head: 9, most: 1 };
/** The pull of a stretch: quiet, as the blue beside it says the same (owner, 24 Dec 2026). */
const STRETCH: ArrowLook = { colour: '#2c52bd', round: '#fbf9f5', wide: 1.8, roundWide: 3.8, shortest: 16, head: 5.5, most: 0.8, bothWays: true };

/** How this phone has been seen to keep up; it is found out anew each time the app is opened. */
let pace: Pace = 'full';

type Spot = readonly [number, number];

/** Everything a picture of it needs, read and worked out once. */
interface Ready {
  readonly person: Person;
  readonly showing: Showing;
  readonly track: Int16Array;
  readonly look: Look;
  readonly working: Working;
  readonly pieces: readonly (Piece & { readonly carried: boolean })[];
  readonly mirrored: boolean;
  readonly shoes: BodyPart | undefined;
}

/** Has every exercise of the plan put on the phone, in the form this browser can show, and says how far that is. */
export const savePictures = (person: PersonId, plan: Plan): Saving => saveFor(person, plan, canDrawFigure());

const each = (muscles: readonly MuscleId[], level: 1 | 2): Working['muscles'] => Object.fromEntries(muscles.map((id) => [id, level]));

/** The muscles that glow: those that work and those that help; of a stretch only those it is for, and the whole of the calf, whose two glow as one. */
function shownOf({ kind, muscles: { primary, secondary } }: Exercise): Working['muscles'] {
  if (kind !== 'stretch') return { ...each(secondary, 2), ...each(primary, 1) };
  return each([...primary, ...secondary.filter((helps) => primary.some((id) => LANE[id] === LANE[helps]))], 1);
}

async function ready({ exercise, person: id, mirrored = false }: FigureOptions): Promise<Ready> {
  const face = new Image();
  face.src = faceOf(id);
  const [person, showing] = await Promise.all([personFor(id), showingOf(exercise.movement, id), face.decode()]);
  return {
    person,
    showing,
    track: readTrack(showing.track),
    look: lookOf(id, face),
    working: { muscles: shownOf(exercise), help: HELP, stretched: exercise.kind === 'stretch' },
    pieces: showing.furniture.map(({ shape, carried = false, ...piece }) => ({ ...piece, mesh: meshOf(shape), carried })),
    mirrored,
    shoes: showing.shod === true ? shoesOf(person) : undefined,
  };
}

/** What a picture shows, and how it is framed. */
interface Shot extends Framing {
  readonly view: View;
  readonly nearer: boolean;
}

/** The whole picture, as the camera has it. */
const wholeShot = ({ showing, mirrored }: Ready, camera: Camera, aspect: number): Shot => ({
  view: camera,
  nearer: false,
  ...framedBy(framed(showing.bounds, showing.view, aspect), camera, aspect, mirrored),
});

/** The nearer picture of a small movement, if there is one. It turns with the camera, and is not needed once the camera is near. */
function nearerShot({ person, showing: { nearer, view, rate }, track }: Ready, camera: Camera): Shot | null {
  if (nearer === undefined || camera.zoom >= NEAR_ENOUGH) return null;
  const start = jointAt(momentAt(track, rate, person.body, 0).frame, nearer.at);
  return {
    view: { yaw: nearer.view.yaw + camera.yaw - view.yaw, pitch: Math.max(LOWEST_NEAR, nearer.view.pitch + camera.pitch - view.pitch) },
    nearer: true,
    center: add(start, nearer.shift),
    tall: nearer.tall,
  };
}

/** This part of the way through its time a movement, which ends gently, is seen to have arrived: its arrow is gone. */
const ARRIVED = 0.8;
/** How strongly an arrow shows at a moment: it comes and goes with the movement, or stays through the hold. */
export function strengthOf({ during: [from, to], until }: Cue, seconds: number, length: number): number {
  const at = seconds % length;
  if (at < from || at > (until ?? to)) return 0;
  const part = (at - from) / (to - from);
  return until === undefined ? Math.sin(Math.PI * Math.min(1, part / ARRIVED)) ** 0.6 : ease(Math.min(1, part * 3));
}

/** An arrow, light round dark so that it shows on anything. */
function drawArrow(paper: CanvasRenderingContext2D, [x, y]: Spot, [toX, toY]: Spot, unit: number, strength: number, look: ArrowLook): void {
  const long = Math.hypot(toX - x, toY - y) || 1;
  const [alongX, alongY] = [(toX - x) / long, (toY - y) / long];
  const reach = Math.max(long, look.shortest * unit);
  const [tipX, tipY] = [x + alongX * reach, y + alongY * reach];
  const head = look.head * unit;
  const path = new Path2D();
  path.moveTo(x, y);
  path.lineTo(tipX, tipY);
  const pointed = ([atX, atY]: Spot, size: number): void => {
    for (const side of [1, -1]) {
      path.moveTo(atX, atY);
      path.lineTo(atX - size * (alongX + 0.75 * side * alongY), atY - size * (alongY - 0.75 * side * alongX));
    }
  };
  pointed([tipX, tipY], head);
  if (look.bothWays) pointed([x, y], -head);
  paper.save();
  paper.globalAlpha = strength * look.most;
  paper.lineCap = 'round';
  paper.lineJoin = 'round';
  for (const [shade, wide] of [[look.round, look.roundWide], [look.colour, look.wide]] as const) {
    paper.strokeStyle = shade;
    paper.lineWidth = wide * unit;
    paper.stroke(path);
  }
  paper.restore();
}

/** How much of the way between its two joints a pull's line covers as it starts, and in full. */
const PULL = { least: 0.12, most: 0.66 } as const;
/** How far a pull has grown, and how strongly it shows. */
export function pullAt({ grows: [from, to], stays, gone }: Pull, seconds: number, length: number): { readonly grown: number; readonly strength: number } {
  const at = seconds % length;
  const grown = ease(Math.min(1, Math.max(0, (at - from) / (to - from))));
  return { grown, strength: at > stays ? Math.max(0, 1 - (at - stays) / (gone - stays)) : Math.min(1, grown * 5) };
}

/** Draws a moment on a canvas as large as it is shown, with its arrows. */
function drawMoment(canvas: HTMLCanvasElement, made: Ready, seconds: number, shotFor: (aspect: number) => Shot | null, arrows: 'whole' | 'nearer' | 'all', sharpest: number = SHARPEST.full): void {
  const { clientWidth: wide, clientHeight: tall } = canvas;
  const shot = wide === 0 || tall === 0 ? null : shotFor(wide / tall);
  if (shot === null) return;
  const { person, showing, track, look, working, pieces, mirrored } = made;
  const { frame, small, warmth, carried } = momentAt(track, showing.rate, person.body, seconds);
  const sharp = Math.min(sharpest, devicePixelRatio);
  const [across, down] = [Math.round(wide * sharp), Math.round(tall * sharp)];
  const [side, other] = showing.works;
  const began = shot.nearer && showing.nearer?.shows !== 'muscle' && side !== undefined && other === undefined ? { side, posed: posePerson(person, momentAt(track, showing.rate, person.body, 0).frame) } : undefined;
  drawOn(canvas, across, down, [
    {
      person,
      posed: posePerson(person, frame, small),
      look,
      working,
      heat: warmth,
      view: shot.view,
      center: shot.center,
      tall: shot.tall,
      pieces: pieces.map((piece) => (piece.carried ? { ...piece, at: carried } : piece)),
      shades: showing.shades,
      ...(showing.goesBack === undefined ? {} : { path: { slab: showing.goesBack / 2, gone: ((seconds / showing.seconds) % 1) * showing.goesBack } }),
      tiled: showing.tiled === true,
      mirrored,
      night: getComputedStyle(canvas).colorScheme === 'dark',
      hem: showing.hem,
      ...(showing.cuffs !== undefined && { cuffs: showing.cuffs }),
      shoes: made.shoes,
      ...(began === undefined ? {} : { began }),
    },
  ]);
  const paper = canvas.getContext('2d');
  if (paper === null) return;
  const spot = (point: Vec): Spot => {
    const [right, below] = pictured(point, shot.view, shot, mirrored);
    return [across / 2 + right * down, down / 2 + below * down];
  };
  if (showing.pull !== undefined) {
    const { from, to, middle = 0.5, beside } = showing.pull;
    const { grown, strength } = pullAt(showing.pull, seconds, showing.seconds);
    const [[x, y], [toX, toY]] = [spot(jointAt(frame, from)), spot(jointAt(frame, to))];
    const long = Math.hypot(toX - x, toY - y) || 1;
    const off = ((beside / shot.tall) * down * (mirrored ? -1 : 1)) / long;
    const [middleX, middleY] = [mix(x, toX, middle) - (toY - y) * off, mix(y, toY, middle) + (toX - x) * off];
    const half = mix(PULL.least, PULL.most, grown) / 2;
    const end = (way: 1 | -1): Spot => [middleX + (toX - x) * half * way, middleY + (toY - y) * half * way];
    if (strength > 0) drawArrow(paper, end(-1), end(1), sharp, strength, STRETCH);
  }
  for (const cue of showing.cues) {
    const strength = arrows === 'all' || (cue.near === true) === (arrows === 'nearer') ? strengthOf(cue, seconds, showing.seconds) : 0;
    if (strength <= 0) continue;
    const from = add(jointAt(frame, cue.at), cue.from);
    drawArrow(paper, spot(from), spot(add(from, cue.way)), sharp, strength, CUE);
  }
}

/** The same moments, drawn beforehand: one file of them side by side, each four wide to three tall. */
function drawnStills({ exercise, person, description, mirrored = false }: FigureOptions, which: 'all' | 'main'): FigurePlayer {
  const element = el('div', { class: 'figure-stills' }, [el('p', { class: 'figure-words' }, [description])]);
  const picture = new Image();
  picture.className = which === 'main' ? 'figure-picture figure-drawn main' : 'figure-picture figure-drawn';
  picture.classList.toggle('mirrored', mirrored);
  picture.alt = description;
  picture.src = stillsOf(exercise.movement, person);
  void picture.decode().then(() => {
    const count = Math.round((picture.naturalWidth * 3) / (picture.naturalHeight * 4));
    picture.style.setProperty('--second', `${String(100 / Math.max(1, count - 1))}%`);
    element.replaceChildren(picture);
  }, () => undefined);
  return { element, close: () => undefined };
}

/** The moments that explain an exercise, side by side: one picture, with one description. Or only the main one (the second: the work itself, before any standing up after it), as near as shows it, for a small picture. */
export function figureStills(options: FigureOptions, which: 'all' | 'main' = 'all'): FigurePlayer {
  if (!canDrawFigure()) return drawnStills(options, which);
  const element = el('div', { class: 'figure-stills' }, [el('p', { class: 'figure-words' }, [options.description])]);
  const closing = new AbortController();
  void ready(options).then((made) => {
    if (closing.signal.aborted) return;
    const home = homeOf(made.showing.view);
    const near = which === 'main' ? nearerShot(made, home) : null;
    const pictures = (which === 'main' ? made.showing.stills.slice(1, 2) : made.showing.stills).map((seconds) => ({ seconds, canvas: el('canvas', { class: 'figure-picture' }) }));
    let request = 0;
    const draw = (): void => {
      request = 0;
      for (const { seconds, canvas } of pictures) drawMoment(canvas, made, seconds, (aspect) => near ?? wholeShot(made, home, aspect), near === null ? 'all' : 'nearer');
    };
    // Drawn on the next frame: a size may not change while sizes are being told.
    const measured = new ResizeObserver(() => {
      if (request === 0) request = requestAnimationFrame(draw);
    });
    if (options.description === '') {
      element.setAttribute('aria-hidden', 'true');
    } else {
      element.setAttribute('role', 'img');
      element.setAttribute('aria-label', options.description);
    }
    element.replaceChildren(...pictures.map(({ canvas }) => canvas));
    measured.observe(element);
    closing.signal.addEventListener('abort', () => {
      cancelAnimationFrame(request);
      measured.disconnect();
    });
  }, () => undefined);
  return {
    element,
    close: () => {
      closing.abort();
    },
  };
}

export function figurePlayer(options: FigureOptions, words: PlayerWords): FigurePlayer {
  if (!canDrawFigure()) return drawnStills(options, 'all');
  if (pace === 'still') return figureStills(options);
  const element = el('div', { class: 'figure-player' }, [el('p', { class: 'figure-words' }, [options.description])]);
  const closing = new AbortController();
  void ready(options).then((made) => {
    if (closing.signal.aborted) return;
    const moving = new AbortController();
    closing.signal.addEventListener('abort', () => {
      moving.abort();
    });
    play(element, made, options.description, words, moving.signal, () => {
      moving.abort();
      const stills = figureStills(options);
      closing.signal.addEventListener('abort', () => {
        stills.close();
      });
      const held = element.contains(document.activeElement);
      element.replaceChildren(stills.element);
      // Its button is gone: whoever was on it goes on from the pictures.
      if (!held) return;
      stills.element.tabIndex = -1;
      stills.element.focus({ preventScroll: true });
    });
  }, () => undefined);
  return {
    element,
    close: () => {
      closing.abort();
    },
  };
}

/** Plays it on `element`; `tooSlow` is called if this phone cannot. */
function play(element: HTMLElement, made: Ready, description: string, words: PlayerWords, closing: AbortSignal, tooSlow: () => void): void {
  const canvas = el('canvas', { class: 'figure-picture', role: 'img', 'aria-label': description, tabindex: 0 });
  const atLeft = made.showing.nearer?.corner === 'left' && !made.mirrored;
  const nearer = made.showing.nearer === undefined ? null : el('canvas', { class: atLeft ? 'figure-nearer at-left' : 'figure-nearer', 'aria-hidden': true });
  let playing = true;
  let onScreen = true;
  let stale = true;
  let request = 0;
  let last: number | undefined;
  let seconds = 0;
  /** The seconds between the pictures drawn since the pace was last looked at. */
  let gaps: number[] = [];

  const step = (now: number): void => {
    request = 0;
    if (playing && last !== undefined) {
      const gap = (now - last) / 1000;
      seconds += Math.min(LONGEST_STEP, gap);
      gaps.push(gap);
      const next = paceAfter(pace, gaps);
      if (next !== null) [pace, gaps] = [next, []];
      if (pace === 'still') {
        tooSlow();
        return;
      }
    }
    last = now;
    if (playing || stale) draw();
    stale = false;
    ask();
  };
  const draw = (): void => {
    const now = camera.now();
    const near = nearer === null ? null : nearerShot(made, now);
    const sharpest = SHARPEST[pace === 'full' ? 'full' : 'softer'];
    drawMoment(canvas, made, seconds, (aspect) => wholeShot(made, now, aspect), near === null ? 'all' : 'whole', sharpest);
    if (nearer === null) return;
    nearer.hidden = near === null;
    drawMoment(nearer, made, seconds, () => near, 'nearer', sharpest);
  };
  /** Asks for the next picture, if there is one to draw. */
  function ask(): void {
    if (request === 0 && onScreen && (playing || stale)) request = requestAnimationFrame(step);
  }
  const redraw = (): void => {
    stale = true;
    ask();
  };
  const camera: HeldCamera = holdCamera(canvas, {
    view: made.showing.view,
    changed: redraw,
    still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    mirrored: () => made.mirrored,
  });
  camera.home(made.showing.view, made.showing.turns);
  const toggle = button({ class: 'button quiet icon-only figure-toggle' }, [], () => {
    playing = !playing;
    last = undefined;
    say();
    ask();
  });
  const say = (): void => {
    toggle.setAttribute('aria-label', playing ? words.pause : words.play);
    toggle.replaceChildren(icon(playing ? 'pause' : 'play'));
  };
  const watcher = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? true;
    last = undefined;
    ask();
  });
  const measured = new ResizeObserver(redraw);
  closing.addEventListener('abort', () => {
    cancelAnimationFrame(request);
    watcher.disconnect();
    measured.disconnect();
    camera.close();
  });
  say();
  element.replaceChildren(canvas, ...(nearer === null ? [] : [nearer]), toggle);
  watcher.observe(canvas);
  measured.observe(canvas);
  ask();
}
