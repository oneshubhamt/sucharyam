/**
 * The figure for the screens (PLAN §10): each person's body, and each exercise as that person does it, read
 * when first needed and kept.
 */

import { BODIES } from '../../content/bodies.ts';
import { FIGURE_FILES } from '../../content/figure/files.ts';
import { BONES, PEOPLE } from '../../content/figure/people.ts';
import { SHOWINGS } from '../../content/figure/showings.ts';
import { personOf, readParts, type Person } from '../core/motion/person.ts';
import type { PersonId } from '../domain/figure-person.ts';
import type { Showing } from '../domain/figure-showing.ts';

/** The build gives each file's address from the script that names it. */
const full = (address: string): string => new URL(address, import.meta.url).href;

/** Where the picture of a person's face is. */
export const faceOf = (id: PersonId): string => full(FIGURE_FILES[id].face);

async function readPerson(id: PersonId): Promise<Person> {
  const response = await fetch(full(FIGURE_FILES[id].shape));
  if (!response.ok) throw new Error(`The figure's file answered ${String(response.status)}.`);
  const standard = BODIES[id.startsWith('female') ? 'female' : 'male'];
  return personOf(id, PEOPLE[id], BONES, standard, readParts(await response.arrayBuffer(), PEOPLE[id].parts));
}

const known = new Map<PersonId, Promise<Person>>();

/** A person ready to be posed. A failure is forgotten, so that it can be tried again. */
export function personFor(id: PersonId): Promise<Person> {
  const had = known.get(id);
  if (had !== undefined) return had;
  const read = readPerson(id);
  known.set(id, read);
  read.catch(() => known.delete(id));
  return read;
}

/** An exercise as this person does it. */
export async function showingOf(exercise: string, person: PersonId): Promise<Showing> {
  const read = new Map(Object.entries(SHOWINGS)).get(exercise);
  if (read === undefined) throw new Error(`Nobody has been drawn doing ${exercise}.`);
  return (await read())[person];
}
