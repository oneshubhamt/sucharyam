/** The figure's people for the screens: each one's body, read from its file when first needed and kept (PLAN §10). */

import { BODIES } from '../../content/bodies.ts';
import { PERSON_FILES, type PersonFiles } from '../../content/figure/files.ts';
import { BONES, MAP_PARTS, PEOPLE } from '../../content/figure/people.ts';
import { personOf, readParts, type Person } from '../core/motion/person.ts';
import type { FigureLook, PersonId } from '../domain/figure-person.ts';

export { MAP_PARTS };
const full = (address: string): string => new URL(address, import.meta.url).href;
/** Where a person's files are: the build gives each address from the script that names it. */
export function filesOf(id: PersonId): PersonFiles {
  const { shape, face, detail } = PERSON_FILES[id];
  return { shape: full(shape), face: full(face), detail: { shape: full(detail.shape), parts: full(detail.parts), relief: full(detail.relief) } };
}

async function bytesOf(address: string): Promise<ArrayBuffer> {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`The figure's file answered ${String(response.status)}.`);
  return response.arrayBuffer();
}

/** Keeps what was made for a key, and forgets a failure so that it can be tried again. */
export function remembered<Key, Made>(make: (key: Key) => Promise<Made>): (key: Key) => Promise<Made> {
  const known = new Map<Key, Promise<Made>>();
  return (key) => {
    const had = known.get(key);
    if (had !== undefined) return had;
    const made = make(key);
    known.set(key, made);
    made.catch(() => known.delete(key));
    return made;
  };
}

const clothed = remembered(async (id: PersonId): Promise<Person> => {
  const standard = BODIES[id.startsWith('female') ? 'female' : 'male'];
  return personOf(id, PEOPLE[id], BONES, standard, readParts(await bytesOf(filesOf(id).shape), PEOPLE[id].parts));
});

const detailed = remembered(async (id: PersonId): Promise<Person> => {
  const [person, file] = await Promise.all([clothed(id), bytesOf(filesOf(id).detail.shape)]);
  return { ...person, parts: { ...person.parts, ...readParts(file, PEOPLE[id].detail) } };
});

/** A person ready to be posed. The detailed look needs a second file, fetched only when it is asked for. */
export const personFor = (id: PersonId, look: FigureLook): Promise<Person> => (look === 'detailed' ? detailed(id) : clothed(id));
