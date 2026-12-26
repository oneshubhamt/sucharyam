/**
 * The figure for the screens (PLAN §10): each person's body, and each exercise as that person does it, read
 * when first needed and kept; and those of a programme, put on the phone beforehand.
 */

import { BODIES } from '../../content/bodies.ts';
import { FIGURE_FILES } from '../../content/figure/files.ts';
import { BONES, PEOPLE } from '../../content/figure/people.ts';
import { SHOWINGS } from '../../content/figure/showings.ts';
import { personOf, readParts, type Person } from '../core/motion/person.ts';
import type { Language } from '../domain/choices.ts';
import type { PersonId } from '../domain/figure-person.ts';
import { isShowing, type Showing } from '../domain/figure-showing.ts';
import type { Plan } from '../domain/plan.ts';
import { exerciseOf } from './library.ts';
import { Pictures, type Saving } from './pictures.ts';
import { soundsOf } from './sounds.ts';

/** The build gives each file's address from the script that names it. */
const full = (address: string): string => new URL(address, import.meta.url).href;

/** Where the picture of a person's face is. */
export const faceOf = (id: PersonId): string => full(FIGURE_FILES[id].face);
const shapeOf = (id: PersonId): string => full(FIGURE_FILES[id].shape);
function addressOf(movement: string, person: PersonId, as: 'moving' | 'still'): string {
  const drawn = SHOWINGS[movement];
  if (drawn === undefined) throw new Error(`Nobody has been drawn doing ${movement}.`);
  return full(drawn[person][as]);
}
/** Where the still pictures of a movement are, side by side in one file, for a browser that cannot draw the figure. */
export const stillsOf = (movement: string, person: PersonId): string => addressOf(movement, person, 'still');

async function fetched(address: string): Promise<Response> {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`A file of the figure answered ${String(response.status)}.`);
  return response;
}

async function readPerson(id: PersonId): Promise<Person> {
  const standard = BODIES[id.startsWith('female') ? 'female' : 'male'];
  return personOf(id, PEOPLE[id], BONES, standard, readParts(await (await fetched(shapeOf(id))).arrayBuffer(), PEOPLE[id].parts));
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

/** A movement as this person does it. */
export async function showingOf(movement: string, person: PersonId): Promise<Showing> {
  const read: unknown = await (await fetched(addressOf(movement, person, 'moving'))).json();
  if (!isShowing(read)) throw new Error(`The file of ${movement} holds no movement.`);
  return read;
}

/** Resolves the first time one of these happens. */
const first = async (...happenings: readonly (readonly [EventTarget, string])[]): Promise<void> => {
  const heard = new AbortController();
  await new Promise<void>((resolve) => {
    for (const [on, name] of happenings) on.addEventListener(name, () => { resolve(); }, { signal: heard.signal });
  });
  heard.abort();
};

const pictures = new Pictures({
  held: async (address) => 'caches' in window && (await caches.match(address)) !== undefined,
  inCharge: async () => {
    // Without service workers nothing can be kept, and this waits for good.
    if (!('serviceWorker' in navigator)) await new Promise(() => undefined);
    if (navigator.serviceWorker.controller === null) await first([navigator.serviceWorker, 'controllerchange']);
  },
  // Whatever the person is looking at goes first.
  fetch: async (address) => {
    await (await fetch(address, { priority: 'low' })).arrayBuffer();
  },
  anotherChance: async () => first([window, 'online'], [document, 'visibilitychange']),
});

/** Puts every exercise of the plan, on all its levels, on the phone as this person does it: moving, where the phone `draws` the figure; and the sounds of its steps and its teaching. */
export function savePictures(person: PersonId, plan: Plan, lang: Language, draws: boolean): Saving {
  const exercises = plan.levels.flat().flatMap(({ exercise }) => exerciseOf(exercise.id, exercise.version) ?? []);
  const files = [...new Set(exercises.flatMap((exercise) => [addressOf(exercise.movement, person, draws ? 'moving' : 'still'), ...(soundsOf(exercise.steps, lang) ?? [])]).concat(plan.teaching.flatMap(({ text }) => soundsOf(text?.paragraphs ?? [], lang) ?? [])))];
  return pictures.save(draws ? [shapeOf(person), faceOf(person), ...files] : files);
}
