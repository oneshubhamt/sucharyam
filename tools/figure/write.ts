/** The files of finished movements in `content/figure/`, and what their still pictures were drawn from: written, and read back by whoever is not in a browser. */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { MOVEMENTS } from '../../content/movements.ts';
import { PERSON_IDS, type PersonId } from '../../source/domain/figure-person.ts';
import { isShowing, type Showing } from '../../source/domain/figure-showing.ts';
import { ROOT } from '../repo.ts';
import { personFor } from './people.ts';
import { showingOf } from './showing.ts';
import { stageOf } from './stage.ts';

export const MOVEMENT_NAMES: readonly string[] = Object.keys(MOVEMENTS).sort();

/** The files, by where they are in `content/figure/`. */
export const INDEX_FILE = 'showings.ts';
export const fileOf = (movement: string, person: PersonId): string => `showings/${movement}/${person}.json`;

/** Lengths to a hundredth; the rate, which counts frames over a whole movement, stays whole. */
const rounded = (key: string, value: unknown): unknown => (typeof value === 'number' && key !== 'rate' ? Math.round(value * 100) / 100 : value);

/** One movement as this person does it. */
export function movementFile(name: string, person: PersonId): string {
  const movement = MOVEMENTS[name];
  if (movement === undefined) throw new Error(`No movement is called ${name}. There are: ${MOVEMENT_NAMES.join(', ')}.`);
  return `${JSON.stringify(showingOf(stageOf(personFor(person), movement)), rounded)}\n`;
}

/** A finished movement as the app gets it. */
export function finished(name: string, person: PersonId): Showing {
  const read: unknown = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'figure', fileOf(name, person)), 'utf8'));
  if (!isShowing(read)) throw new Error(`${fileOf(name, person)} is not a finished movement.`);
  return read;
}

/** The still pictures of a movement, side by side in one file, for a phone that cannot draw the figure (`npm run figure:pictures`). */
export const pictureOf = (movement: string, person: PersonId): string => `pictures/${movement}/${person}.webp`;
export const DRAWN_FROM_FILE = 'pictures/drawn-from.json';

/** A mark of all that the still pictures of a movement show, so that a test can tell when they are out of date. */
export function drawnFrom(movement: string, person: PersonId): string {
  const hash = createHash('sha256');
  for (const file of [fileOf(movement, person), `${person}.bin`, `${person}-face.webp`]) hash.update(fs.readFileSync(path.join(ROOT, 'content', 'figure', file)));
  return hash.digest('hex').slice(0, 16);
}

const nameOf = (movement: string, person: PersonId): string => `${movement}-${person}`.replaceAll(/-./gu, ([, letter = '']) => letter.toUpperCase());

export const indexFile = (): string => `/**
 * The movements the figure can do (PLAN §10), by the name exercises give them, and where the browser finds each as
 * each person does it: moving, and in still pictures. Written by \`npm run figure:movements\`. As with \`files.ts\`, only the app's bundler can read
 * these imports.
 */

import type { PersonId } from '../../source/domain/figure-person.ts';
${MOVEMENT_NAMES.flatMap((name) => PERSON_IDS.map((person) => `import ${nameOf(name, person)} from './${fileOf(name, person)}';\nimport ${nameOf(name, person)}Still from './${pictureOf(name, person)}';\n`)).join('')}
export const SHOWINGS: Readonly<Record<string, Readonly<Record<PersonId, { readonly moving: string; readonly still: string }>>>> = {
${MOVEMENT_NAMES.map((name) => `  '${name}': {\n${PERSON_IDS.map((person) => `    '${person}': { moving: ${nameOf(name, person)}, still: ${nameOf(name, person)}Still },\n`).join('')}  },\n`).join('')}};
`;
