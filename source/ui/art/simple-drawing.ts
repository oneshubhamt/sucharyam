/**
 * The simple drawing (PLAN §10): a calm, clothed figurine in SVG, female or male, its muscles at work as
 * soft tints. It draws what `drawing/picture.ts` works out; only what changed is written to the page.
 */

import { eyeAt, FRONT } from '../../core/motion/camera.ts';
import type { Frame } from '../../core/motion/skeleton.ts';
import type { View } from '../../domain/figure.ts';
import { pictureOf, reachOf, seatFor, type Part } from './drawing/picture.ts';
import type { FigureView, FittedProp, Highlights } from './view.ts';

const SVG = 'http://www.w3.org/2000/svg';

export interface SimpleDrawing extends FigureView {
  readonly element: SVGSVGElement;
  still(): SVGSVGElement;
  /** Fits the picture to everything the figure does: the frames given, from the views given, or from the camera. */
  fit(frames: readonly Frame[], views?: readonly View[]): void;
}

/** What is on the page, kept here so that a picture costs only what changed since the last. */
interface DrawnPart {
  readonly group: SVGGElement;
  order: string;
  readonly paths: Map<string, { readonly path: SVGPathElement; now: string }>;
}

/** The drawing of a figure, named by `label` for a screen reader. */
export function simpleDrawing(first: Frame, label: string): SimpleDrawing {
  const element = document.createElementNS(SVG, 'svg');
  element.setAttribute('class', 'figure-drawing');
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', label);
  const drawn = new Map<string, DrawnPart>();
  let frame = first;
  let view = FRONT;
  let highlights: Highlights = {};
  let props: readonly FittedProp[] = [];
  let shown: readonly SVGGElement[] = [];

  const picture = (of: Frame, from: View): readonly Part[] => pictureOf({ frame: of, eye: eyeAt(from), highlights, seats: props.map(({ usedBy }) => seatFor(usedBy)) });

  const drawPart = (part: Part): SVGGElement => {
    let there = drawn.get(part.id);
    if (there === undefined) {
      there = { group: document.createElementNS(SVG, 'g'), order: '', paths: new Map() };
      drawn.set(part.id, there);
    }
    // A part always has the same marks in the same order, but for the hair's knot, which goes behind or before.
    const order = part.marks.map(({ id }) => id).join(' ');
    const reordered = there.order !== order;
    for (const mark of part.marks) {
      let one = there.paths.get(mark.id);
      if (one === undefined) {
        one = { path: document.createElementNS(SVG, 'path'), now: '' };
        one.path.setAttribute('class', `figure-${mark.tone}`);
        there.paths.set(mark.id, one);
      }
      if (one.now !== mark.path) {
        one.now = mark.path;
        one.path.setAttribute('d', mark.path);
      }
      if (reordered) there.group.append(one.path);
    }
    if (reordered) there.order = order;
    return there.group;
  };

  return {
    element,
    setPose: (to) => {
      frame = to;
    },
    setCamera: (to) => {
      view = to;
    },
    setHighlights: (to) => {
      highlights = to;
    },
    setProps: (to) => {
      props = to;
    },
    fit: (frames, views = [view]) => {
      element.setAttribute('viewBox', reachOf(frames.flatMap((of) => views.map((from) => picture(of, from)))).join(' '));
    },
    draw: () => {
      const groups = picture(frame, view).map(drawPart);
      if (groups.length !== shown.length || groups.some((group, index) => group !== shown[index])) {
        element.replaceChildren(...groups);
        shown = groups;
      }
    },
    still: () => {
      const copy = element.cloneNode(true);
      if (!(copy instanceof SVGSVGElement)) throw new Error('A drawing copies as a drawing.');
      return copy;
    },
  };
}
