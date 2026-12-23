/** The files of finished movements in `content/figure/`, as text. */

import { MOVEMENTS } from '../../content/movements.ts';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { personFor } from './people.ts';
import { showingOf } from './showing.ts';
import { stageOf } from './stage.ts';

export const MOVEMENT_NAMES: readonly string[] = Object.keys(MOVEMENTS).sort();

/** The files, by where they are in `content/figure/`. */
export const INDEX_FILE = 'showings.ts';
export const fileOf = (movement: string): string => `showings/${movement}.ts`;

/** A value as TypeScript, lists of numbers on one line, lengths to a tenth of a millimetre. */
function written(value: unknown, indent = ''): string {
  if (typeof value === 'number') return String(Math.round(value * 100) / 100);
  if (typeof value !== 'object' || value === null) return typeof value === 'string' ? `'${value}'` : String(value);
  const inner = `${indent} `;
  const lines = (parts: readonly string[], [open, close]: readonly [string, string]): string => (parts.length === 0 ? `${open}${close}` : `${open}\n${parts.map((part) => inner + part).join(',\n')}\n${indent}${close}`);
  if (!Array.isArray(value)) {
    return lines(Object.entries(value).map(([key, one]) => `${/^\w+$/u.test(key) ? key : `'${key}'`}: ${key === 'rate' ? String(one) : written(one, inner)}`), ['{', '}']);
  }
  if (value.length > 0 && value.every((one) => typeof one === 'number')) return `[${value.map((one) => written(one)).join(', ')}]`;
  return lines(value.map((one) => written(one, inner)), ['[', ']']);
}

/** One movement as every person does it. */
export function movementFile(name: string): string {
  const movement = MOVEMENTS[name];
  if (movement === undefined) throw new Error(`No movement is called ${name}. There are: ${MOVEMENT_NAMES.join(', ')}.`);
  const people = Object.fromEntries(PERSON_IDS.map((id) => [id, showingOf(stageOf(personFor(id), movement))]));
  return `/** The movement ${name} as each person does it: written by \`npm run figure:movements\`, never by hand. */

import type { Showings } from '../showings.ts';

export const SHOWN: Showings = ${written(people)};
`;
}

export const indexFile = (): string => `/** The movements the figure can do (PLAN §10), by the name exercises give them. Each is a file of its own, read when it is first shown. Written by \`npm run figure:movements\`. */

import type { PersonId } from '../../source/domain/figure-person.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';

export type Showings = Readonly<Record<PersonId, Showing>>;

export const SHOWINGS = {
${MOVEMENT_NAMES.map((name) => `  '${name}': async (): Promise<Showings> => (await import('./${fileOf(name)}')).SHOWN,\n`).join('')}};
`;
