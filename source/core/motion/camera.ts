/**
 * The camera (PLAN §10): it stands round the figure at a distance that keeps parallel lines parallel, so
 * a limb is the same length wherever it points. It can travel, by the shorter way round, from one view to
 * another: from the muscle figure to the exercise, as one shot.
 */

import type { View } from '../../domain/figure.ts';
import { cross, mix, radians, type Vec } from './space.ts';

export const FRONT: View = { yaw: 0, pitch: 0 };
export const BEHIND: View = { yaw: 180, pitch: 0 };

/** The directions, in the figure's space, of the picture's right, its top, and toward the viewer. */
export interface Eye {
  readonly right: Vec;
  readonly top: Vec;
  readonly toward: Vec;
}

export function eyeAt(view: View): Eye {
  const yaw = radians(view.yaw);
  const pitch = radians(view.pitch);
  const right: Vec = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const toward: Vec = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  return { right, top: cross(toward, right), toward };
}

/** Starting and stopping gently: no speed at either end. */
export const ease = (t: number): number => t * t * t * (10 - 15 * t + 6 * t * t);

/** The view part of the way (`t`, 0 to 1) along the camera's path. */
export function viewBetween(from: View, to: View, t: number): View {
  const turn = ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180;
  const eased = ease(Math.min(1, Math.max(0, t)));
  return { yaw: from.yaw + turn * eased, pitch: mix(from.pitch, to.pitch, eased) };
}
