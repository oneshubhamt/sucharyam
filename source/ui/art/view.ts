/**
 * What every way of drawing the figure offers (PLAN §10, "How it is built"): the simple drawing now, the
 * 3D anatomy figure in package 1.4b-2. The motion is worked out before it gets here, so either can change
 * without touching an exercise.
 */

import type { Frame } from '../../core/motion/skeleton.ts';
import type { Effort, Prop, View } from '../../domain/figure.ts';
import type { MuscleId } from '../../domain/muscles.ts';

/** How hard each muscle is shown working; one left out keeps the body's colour. */
export type Highlights = Readonly<Partial<Record<MuscleId, Effort>>>;

/** A prop, and the figure as it is when it uses it, which the prop is fitted to. */
export interface FittedProp {
  readonly prop: Prop;
  readonly usedBy: Frame;
}

export interface FigureView {
  readonly element: Element;
  setPose(frame: Frame): void;
  setCamera(view: View): void;
  setHighlights(highlights: Highlights): void;
  setProps(props: readonly FittedProp[]): void;
  /** Shows what was set. */
  draw(): void;
  /** A picture of the figure as it is now, which stays as it is. */
  still(): Element;
}
