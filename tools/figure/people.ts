/** The figure's people, read from their files in `content/figure/`. */

import fs from 'node:fs';
import path from 'node:path';
import { BODIES } from '../../content/bodies.ts';
import { BONES, PEOPLE } from '../../content/figure/people.ts';
import { personOf, readParts, type Person } from '../../source/core/motion/person.ts';
import type { PersonId } from '../../source/domain/figure-person.ts';
import { ROOT } from '../repo.ts';

function readPerson(id: PersonId): Person {
  const { buffer } = Uint8Array.from(fs.readFileSync(path.join(ROOT, 'content', 'figure', `${id}.bin`)));
  return personOf(id, PEOPLE[id], BONES, BODIES[id.startsWith('female') ? 'female' : 'male'], readParts(buffer, PEOPLE[id].parts));
}

const known = new Map<PersonId, Person>();
export function personFor(id: PersonId): Person {
  const person = known.get(id) ?? readPerson(id);
  known.set(id, person);
  return person;
}
