/** The muscle map (PLAN §10): the figure standing, from in front and from behind, lit by what was worked. */

import { BEHIND, FRONT } from '../../core/motion/camera.ts';
import { placeFigure } from '../../core/motion/skeleton.ts';
import { fullPose } from '../../core/motion/timeline.ts';
import type { Body, PoseSpec } from '../../domain/figure.ts';
import { el } from '../kit/dom.ts';
import { simpleDrawing } from './simple-drawing.ts';
import type { Highlights } from './view.ts';

/** Standing easily, the arms a little away from the body so every muscle shows. */
const OPEN: PoseSpec = { both: { 'hip.abduct': 5, 'shoulder.abduct': 16, 'shoulder.rotate': 20, 'elbow.flex': 6 } };

export function muscleMap(body: Body, highlights: Highlights, label: string): HTMLElement {
  const frame = placeFigure(body, fullPose(OPEN));
  const drawing = simpleDrawing(frame, label);
  drawing.setHighlights(highlights);
  drawing.fit([frame], [FRONT, BEHIND]);
  const pictures = [FRONT, BEHIND].map((view) => {
    drawing.setCamera(view);
    drawing.draw();
    const still = drawing.still();
    still.removeAttribute('role');
    still.removeAttribute('aria-label');
    still.setAttribute('aria-hidden', 'true');
    return still;
  });
  return el('div', { class: 'muscle-map', role: 'img', 'aria-label': label }, pictures);
}
