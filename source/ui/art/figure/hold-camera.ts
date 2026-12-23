/**
 * Lets someone move the figure's camera (PLAN §10). One finger moving sideways turns the figure; one moving
 * up or down scrolls the page, as everywhere else; two fingers pinch and move; a double tap goes back. The
 * wheel scrolls the page until the figure has been clicked or reached by Tab. Arrow keys turn it, plus and
 * minus bring it nearer and farther, zero goes back.
 */

import { FREE, cameraBetween, homeOf, moved, turned, turnedBy, zoomed, type Camera } from '../../../core/motion/camera.ts';
import type { View } from '../../../domain/figure.ts';
import type { Freedom } from '../../../domain/figure-showing.ts';

const GLIDE_MS = 380;
const DOUBLE_TAP_MS = 350;
const DOUBLE_TAP_PX = 28;
/** A finger that has moved less than this may still be a tap. */
const TAP_PX = 6;
export const NEARER = 1.35;
export const TURN_DEGREES = 30;
const KEY_TURN = 0.075;
const KEY_MOVE = 0.1;

type Spot = readonly [number, number];

export interface HeldCamera {
  readonly now: () => Camera;
  /** A new view to come home to, and how far it may be turned; glided to, or at once. */
  readonly home: (view: View, freedom?: Freedom, glide?: boolean) => void;
  readonly back: () => void;
  readonly zoom: (by: number) => void;
  readonly turn: (degrees: number) => void;
  readonly close: () => void;
}

export interface HoldOptions {
  readonly view: View;
  readonly changed: () => void;
  /** Whether motion is asked to be reduced: then it moves at once. */
  readonly still: () => boolean;
  /** Whether the picture is shown as in a mirror, so a drag still follows the finger. */
  readonly mirrored: () => boolean;
}

export function holdCamera(element: HTMLElement, { view, changed, still, mirrored }: HoldOptions): HeldCamera {
  let home = homeOf(view);
  let camera = home;
  let freedom = FREE;
  let gliding = 0;
  const fingers = new Map<number, Spot>();
  let spread = 0;
  let touch: { readonly at: number; readonly spot: Spot; far: boolean; many: boolean } | null = null;
  let lastTap: { readonly at: number; readonly spot: Spot } | null = null;
  const way = (): number => (mirrored() ? -1 : 1);

  const set = (next: Camera): void => {
    cancelAnimationFrame(gliding);
    camera = next;
    changed();
  };
  const glideTo = (to: Camera): void => {
    if (still()) {
      set(to);
      return;
    }
    cancelAnimationFrame(gliding);
    const from = camera;
    const began = performance.now();
    const step = (): void => {
      const t = (performance.now() - began) / GLIDE_MS;
      camera = t >= 1 ? to : cameraBetween(from, to, t, freedom);
      changed();
      if (t < 1) gliding = requestAnimationFrame(step);
    };
    step();
  };
  /** A place on the screen as a place in the picture, from its middle. */
  const inPicture = (x: number, y: number): Spot => {
    const box = element.getBoundingClientRect();
    return [(x - box.left) / box.width - 0.5, (y - box.top) / box.height - 0.5];
  };
  const apart = ([ax, ay]: Spot, [bx, by]: Spot): number => Math.hypot(ax - bx, ay - by);

  const listening = new AbortController();
  const on = <Kind extends keyof HTMLElementEventMap>(kind: Kind, run: (event: HTMLElementEventMap[Kind]) => void, passive = true): void => {
    element.addEventListener(kind, run, { signal: listening.signal, passive });
  };

  on('pointerdown', (event) => {
    if (event.button !== 0 || (event.target instanceof Element && event.target.closest('button') !== null)) return;
    if (event.pointerType === 'mouse') element.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    if (fingers.size === 1) touch = { at: event.timeStamp, spot: [event.clientX, event.clientY], far: false, many: false };
    else if (touch !== null) touch.many = true;
    spread = 0;
  });
  on('pointermove', (event) => {
    const was = fingers.get(event.pointerId);
    if (was === undefined) return;
    const now: Spot = [event.clientX, event.clientY];
    const { clientWidth: width, clientHeight: height } = element;
    if (fingers.size === 1) {
      if (touch !== null && !touch.far && apart(now, touch.spot) < TAP_PX) return;
      if (touch !== null) touch.far = true;
      set(turned(camera, (way() * (now[0] - was[0])) / width, (now[1] - was[1]) / width, freedom));
    }
    fingers.set(event.pointerId, now);
    const [first, second] = [...fingers.values()];
    if (fingers.size !== 2 || first === undefined || second === undefined) return;
    const wide = apart(first, second);
    if (spread > 0) {
      const middle = inPicture((first[0] + second[0]) / 2, (first[1] + second[1]) / 2);
      const nearer = zoomed(camera, wide / spread, middle, freedom);
      set(moved(nearer, (now[0] - was[0]) / 2 / width, (now[1] - was[1]) / 2 / height, freedom));
    }
    spread = wide;
  });
  const lifted = (event: PointerEvent): void => {
    if (!fingers.delete(event.pointerId)) return;
    spread = 0;
    if (fingers.size > 0) return;
    const tapped = event.type === 'pointerup' && touch !== null && !touch.far && !touch.many && event.timeStamp - touch.at < DOUBLE_TAP_MS;
    touch = null;
    if (!tapped) return;
    const spot: Spot = [event.clientX, event.clientY];
    const again = lastTap !== null && event.timeStamp - lastTap.at < DOUBLE_TAP_MS && apart(spot, lastTap.spot) < DOUBLE_TAP_PX;
    lastTap = again ? null : { at: event.timeStamp, spot };
    if (again) glideTo(home);
  };
  on('pointerup', lifted);
  on('pointercancel', lifted);
  // Two fingers are the figure's, or the page would scroll and zoom under them.
  on('touchmove', (event) => {
    if (event.touches.length > 1 && event.cancelable) event.preventDefault();
  }, false);
  // Safari's own pinch, which the types do not know.
  element.addEventListener('gesturestart', (event) => {
    event.preventDefault();
  }, { signal: listening.signal });
  on('wheel', (event) => {
    const pinch = event.ctrlKey || event.metaKey;
    if (!pinch && !element.contains(document.activeElement)) return;
    const by = Math.exp(-event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 0.05 : pinch ? 0.01 : 0.0016));
    const next = zoomed(camera, by, inPicture(event.clientX, event.clientY), freedom);
    if (!pinch && next.zoom === camera.zoom) return;
    event.preventDefault();
    set(next);
  }, false);
  on('keydown', (event) => {
    if (event.target !== element || event.altKey || event.ctrlKey || event.metaKey) return;
    const arrows: Readonly<Record<string, Spot>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const arrow = arrows[event.key];
    if (arrow !== undefined) {
      const [across, down] = arrow;
      set(event.shiftKey ? moved(camera, -across * KEY_MOVE, -down * KEY_MOVE, freedom) : turned(camera, way() * across * KEY_TURN, down * KEY_TURN * 2, freedom));
    } else if (event.key === '+' || event.key === '=') glideTo(zoomed(camera, NEARER, [0, 0], freedom));
    else if (event.key === '-' || event.key === '_') glideTo(zoomed(camera, 1 / NEARER, [0, 0], freedom));
    else if (event.key === '0' || event.key === 'Home') glideTo(home);
    else return;
    event.preventDefault();
  }, false);

  return {
    now: () => camera,
    home: (next, within = FREE, glide = false) => {
      freedom = within;
      home = homeOf(next);
      if (glide) glideTo(home);
      else set(home);
    },
    back: () => {
      glideTo(home);
    },
    zoom: (by) => {
      glideTo(zoomed(camera, by, [0, 0], freedom));
    },
    turn: (degrees) => {
      glideTo(turnedBy(camera, way() * degrees, freedom));
    },
    close: () => {
      listening.abort();
      cancelAnimationFrame(gliding);
    },
  };
}
