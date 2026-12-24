/** The page in which `npm run figure:pictures` draws an exercise's moments, with the app's own figure. */

import { EXERCISES } from '../../content/exercises.ts';
import type { PersonId } from '../../source/domain/figure-person.ts';
import { figureStills } from '../../source/ui/art/figure/player.ts';

/** How wide each moment is, in dots, and how much smaller the file may get at the cost of what nobody sees. */
const WIDE = 400;
const TALL = 300;
const QUALITY = 0.85;

const turn = async (): Promise<number> =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });

/** The moments side by side in one picture, as the address of its data. */
async function drawn(movement: string, person: PersonId): Promise<string> {
  const exercise = EXERCISES.flat().find((one) => one.movement === movement);
  if (exercise === undefined) throw new Error(`No exercise is shown by ${movement}.`);
  const stills = figureStills({ exercise, person, description: movement });
  const { element } = stills;
  document.body.replaceChildren(element);
  let canvases: readonly HTMLCanvasElement[] = [];
  while (canvases.length === 0 || canvases.some(({ width }) => width !== WIDE)) {
    await turn();
    canvases = [...element.querySelectorAll('canvas')];
    for (const { style } of canvases) Object.assign(style, { flex: 'none', width: `${String(WIDE)}px`, height: `${String(TALL)}px`, aspectRatio: 'auto', maxHeight: 'none' });
  }
  const row = document.createElement('canvas');
  row.width = WIDE * canvases.length;
  row.height = TALL;
  canvases.forEach((canvas, index) => row.getContext('2d')?.drawImage(canvas, index * WIDE, 0));
  stills.close();
  return row.toDataURL('image/webp', QUALITY);
}

Object.assign(window, { drawn });
