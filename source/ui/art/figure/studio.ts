/**
 * The one place the figure is drawn (PLAN §10). A browser allows a page only a few WebGL canvases, so every
 * figure and still on a screen is drawn on one hidden canvas and copied to its own; a person's shape is then
 * also on the graphics chip only once. If the browser takes the canvas away, the next picture makes a new one.
 */

import type { MapPart, FigureLook, PersonId } from '../../../domain/figure-person.ts';
import { lookOf, type Look, type LookPictures, type Working } from './looks.ts';
import { paintMap } from './map.ts';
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

async function pictureAt(address: string): Promise<HTMLImageElement> {
  const picture = new Image();
  picture.src = address;
  await picture.decode();
  return picture;
}

export interface PictureFiles {
  readonly face: string;
  readonly detail: { readonly parts: string; readonly relief: string };
}

/** Fetches what a look is painted with, and paints its muscle map for the muscles at work. */
export async function lookFor(id: PersonId, look: FigureLook, files: PictureFiles, parts: readonly MapPart[], working: Working, clothed: boolean): Promise<Look> {
  const [face, map] = await Promise.all([
    pictureAt(files.face),
    look === 'simple'
      ? undefined
      : Promise.all([pictureAt(files.detail.parts), pictureAt(files.detail.relief)]).then(([drawn, relief]) => ({ ...paintMap(drawn, parts, working), relief })),
  ]);
  const pictures: LookPictures = map === undefined ? { face } : { face, map };
  return lookOf(id, look, pictures, working, clothed);
}
