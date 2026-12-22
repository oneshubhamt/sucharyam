/**
 * The detailed look's muscle map, coloured (PLAN §10). The file says for each dot of the map which
 * structure is there, how far its border is and what lies across it; from that this paints each structure
 * its calm colour, a fine line where two meet, and, on a second picture, where the working muscles are.
 */

import { mix } from '../../../core/motion/space.ts';
import type { MapPart } from '../../../domain/figure-person.ts';
import type { Look, Working } from './looks.ts';

type Colour = readonly [number, number, number];
export function colourOf(hex: string): Colour {
  const part = (at: number): number => Number.parseInt(hex.slice(at, at + 2), 16) / 255;
  return [part(1), part(3), part(5)];
}

const TISSUE: Readonly<Record<MapPart['kind'], string>> = {
  plain: '#e2cdb8',
  muscle: '#d9bca4',
  fascia: '#dfd2c1',
  tendon: '#e6d9c6',
  bone: '#ebdfcc',
  hair: '#e2cdb8',
};
const LINE = '#6d5142';
/** Structures told apart from others of their kind; the last two lie under a sheet of fascia, which is what shows while they rest. */
const OWN_TONE: Readonly<Record<string, string>> = {
  'quadriceps-tendon': '#e2d1b6',
  patella: '#efe4d2',
  'patellar-tendon': '#d8c5a6',
  'tibial-tuberosity': '#e9dcc7',
  groin: '#c9a88f',
  'erector-spinae': '#dccbb6',
  'internal-oblique': '#dccbb6',
};
const VEILED: ReadonlySet<string> = new Set(['erector-spinae', 'internal-oblique']);
const KNEE_CHAIN: ReadonlySet<string> = new Set(['quadriceps-tendon', 'patella', 'patellar-tendon', 'tibial-tuberosity']);

/** How dark the line is where two structures meet: darkest between two muscles, faint inside one, none on plain skin. */
function lineBetween(a: MapPart, b: MapPart): number {
  const kinds = [a, b].map((part) => (VEILED.has(part.id) ? 'fascia' : part.kind));
  const muscles = kinds.filter((kind) => kind === 'muscle').length;
  const flat = kinds.filter((kind) => kind === 'plain' || kind === 'hair').length;
  if (a.id === 'groin' || b.id === 'groin') return 0.16;
  const chained = [a, b].filter((part) => KNEE_CHAIN.has(part.id)).length;
  if (chained === 2 || (chained === 1 && muscles === 0)) return 0.5;
  if (flat === 2) return 0;
  if (flat === 1) return muscles > 0 ? 0.3 : kinds.includes('hair') ? 0 : 0.06;
  if (muscles === 2) return (a.muscle !== null && a.muscle === b.muscle) || a.id.split('-')[0] === b.id.split('-')[0] ? 0.4 : 0.8;
  return muscles === 1 ? 0.5 : 0.2;
}

function smoothstep(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function canvasOf(width: number, height: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) throw new Error('This browser cannot draw the muscle map.');
  return [canvas, context];
}

/** Paints the map from the picture that holds its structures by number (`parts`). */
export function paintMap(structures: HTMLImageElement, parts: readonly MapPart[], working: Working): Omit<NonNullable<Look['map']>, 'relief'> {
  const { width, height } = structures;
  const [colours, paper] = canvasOf(width, height);
  paper.drawImage(structures, 0, 0);
  const drawn = paper.getImageData(0, 0, width, height);
  const dots = drawn.data;
  const [work, workPaper] = canvasOf(width, height);
  const lit = workPaper.createImageData(width, height);

  const count = parts.length;
  const line = colourOf(LINE);
  const tones = parts.map((part) => colourOf(OWN_TONE[part.id] ?? TISSUE[part.kind]));
  const levels = parts.map((part) => (part.muscle === null ? 0 : (working.muscles[part.muscle] ?? 0)));
  const lines = parts.flatMap((a) => parts.map((b) => lineBetween(a, b)));
  const plain = parts.findIndex((part) => part.id === 'groin');

  for (let at = 0; at < dots.length; at += 4) {
    const here = Math.min(dots[at] ?? 0, count - 1);
    const across = Math.min(dots[at + 2] ?? 0, count - 1);
    const distance = (((dots[at + 1] ?? 1) - 1) / 254) * 0.6;
    const weight = lines[here * count + across] ?? 0;
    const inked = weight * (1 - smoothstep(0.035 + 0.05 * weight, 0.1 + 0.06 * weight, distance));
    const mine = 0.5 + 0.5 * smoothstep(0, 0.07, distance);
    const [a, b] = [tones[here], tones[across]];
    if (a === undefined || b === undefined) continue;
    for (const channel of [0, 1, 2] as const) dots[at + channel] = 255 * mix(mix(b[channel], a[channel], mine), line[channel], inked);
    // A little see-through marks the surface the renderer keeps even.
    dots[at + 3] = here === plain ? 226 : 255;
    for (const level of [1, 2] as const) {
      lit.data[at + level - 1] = 255 * (1 - inked) * ((levels[here] === level ? mine : 0) + (levels[across] === level ? 1 - mine : 0));
    }
    lit.data[at + 3] = 255;
  }
  paper.putImageData(drawn, 0, 0);
  workPaper.putImageData(lit, 0, 0);
  return { colours, work };
}
