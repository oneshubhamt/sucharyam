/**
 * The one place the figure is drawn (PLAN §10). A browser allows a page only a few WebGL canvases, so every
 * figure and still on a screen is drawn on one hidden canvas and copied to its own; a person's shape is then
 * also on the graphics chip only once. If the browser takes the canvas away, the next picture makes a new one.
 */

import { painterFor, type Painter, type Scene } from './painter.ts';

let canvas: HTMLCanvasElement | undefined;
let painter: Painter | null | undefined;

function studio(): { readonly canvas: HTMLCanvasElement; readonly painter: Painter } | null {
  if (canvas === undefined || painter === undefined) {
    const made = document.createElement('canvas');
    canvas = made;
    painter = painterFor(made);
    made.addEventListener('webglcontextlost', () => {
      if (canvas === made) painter = undefined;
    });
  }
  return painter === null ? null : { canvas, painter };
}

/** Whether this browser can draw the figure; one that cannot shows its pictures drawn beforehand. */
export const canDrawFigure = (): boolean => studio() !== null;

/** Draws scenes, one over another, and puts the picture on `target`, `width` by `height` of its own dots. */
export function drawOn(target: HTMLCanvasElement, width: number, height: number, scenes: readonly Scene[]): void {
  const at = studio();
  const paper = target.getContext('2d');
  if (at === null || paper === null) return;
  // The hidden canvas only grows: changing its size clears it and costs time.
  if (at.canvas.width < width || at.canvas.height < height) {
    at.canvas.width = Math.max(width, at.canvas.width);
    at.canvas.height = Math.max(height, at.canvas.height);
  }
  for (const scene of scenes) at.painter.draw({ ...scene, port: scene.port ?? [0, 0, width, height] });
  if (target.width !== width || target.height !== height) {
    target.width = width;
    target.height = height;
  } else paper.clearRect(0, 0, width, height);
  paper.drawImage(at.canvas, 0, at.canvas.height - height, width, height, 0, 0, width, height);
}
