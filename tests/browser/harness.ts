/**
 * The page the browser journeys drive (BUILD §3: "the real app in a browser"). It runs the real data
 * layer and commands over Chromium's own IndexedDB, Web Locks and BroadcastChannel. It is built beside
 * the app and served from the same origin, so it shares the app's storage. Every call takes and returns
 * plain data; the journeys, in Node, decide what is right.
 *
 * A command is given as a list of steps, since a function cannot cross into the page. What is stored is encrypted
 * with a key that stays in the browser, so what the journeys want to read of it is opened here, by the data layer.
 */

import { DATABASES, STORES } from '../../contracts/canonical-identities.ts';
import { ErrorLog } from '../../source/app/diagnostics.ts';
import { createProfile, readName } from '../../source/app/profiles.ts';
import { Session } from '../../source/app/session.ts';
import { browserEnvironment } from '../../source/data/environment.ts';
import { personDatabaseName } from '../../source/data/person-database.ts';
import { createStorage } from '../../source/data/storage.ts';
import { isPlainObject } from '../../source/domain/codec.ts';
import type { Language, PresentationId, Theme } from '../../source/domain/choices.ts';
import { KINDS } from '../../source/domain/kinds-table.ts';
import type { AnyKind } from '../../source/domain/kinds.ts';
import { isProfileId, type ProfileId } from '../../source/domain/profile-id.ts';
import { StorageRefused, type Command, type DeviceStore, type PersonStore, type RefusalReason, type WriteTx, type Written } from '../../source/domain/store.ts';
import { timeZoneOf } from '../../source/domain/time.ts';
import { NOTE, TALLY } from '../fixtures/kinds.ts';
import { asText } from './as-text.ts';

/** One step of a command. */
export type Step =
  /** Adds a note. */
  | { readonly op: 'add'; readonly text: string }
  /** Replaces a note, as it was when read (perhaps in another tab, perhaps since changed), with new text. */
  | { readonly op: 'replace'; readonly seen: unknown; readonly text: string }
  /** Reads a note by its id. */
  | { readonly op: 'get'; readonly id: string }
  /** Adds an entry of any kind. */
  | { readonly op: 'create'; readonly kind: string; readonly content: unknown }
  /** Sets the theme. */
  | { readonly op: 'theme'; readonly theme: Theme }
  /** Waits on a timer, as on anything outside the database. */
  | { readonly op: 'wait' }
  /** Fails part-way. */
  | { readonly op: 'throw' };

/** What running a command came to. */
export type Outcome =
  | { readonly status: 'written'; readonly changes: number; readonly counter: number | null }
  | { readonly status: 'refused'; readonly reason: RefusalReason }
  | { readonly status: 'failed'; readonly name: string };

export interface NewPerson {
  readonly name: string;
  readonly lang: Language;
  readonly presentation: PresentationId;
  readonly theme: Theme;
  readonly scale: number;
}

/** A note as stored, and as the journeys hand it back in a `replace` step. */
export interface NoteSeen {
  readonly id: string;
  readonly text: string;
}

export interface Notes {
  readonly entries: readonly NoteSeen[];
  readonly held: number;
}

export interface Harness {
  /** Makes a person as the app does: their database, their line in the device's list (active). */
  makePerson(person: NewPerson): Promise<string>;
  /** Runs one command through the person's session, which keeps it for undo. */
  run(profile: string, steps: readonly Step[]): Promise<Outcome>;
  /** Undoes the session's last command. */
  undo(profile: string): Promise<Outcome>;
  /** Opens the person's database afresh, and tries one command on it. */
  runFresh(profile: string, steps: readonly Step[]): Promise<{ readonly opening: string; readonly outcome: Outcome | null }>;
  /** Many commands at once, each adding one note, to race against another tab. */
  addMany(profile: string, prefix: string, count: number): Promise<readonly Outcome[]>;
  notes(profile: string): Promise<Notes>;
  /** The note as stored, whole, to hand back in a `replace` step. */
  seen(profile: string, id: string): Promise<unknown>;
  counter(profile: string): Promise<number>;
  /** The person's settings as stored, by key. */
  settings(profile: string): Promise<Readonly<Record<string, unknown>>>;
  /** Every entry of a kind in the person's database, opened. */
  opened(profile: string, kind: string): Promise<readonly unknown[]>;
  /** How many entries of each kind the person's database holds. */
  counts(profile: string): Promise<Readonly<Record<string, number>>>;
  /** Every value in the given stores of the person's database, as stored, as text. */
  snapshot(profile: string, stores: readonly string[]): Promise<string>;
  /** Everything stored for this site, as text, by where it is: `<database> <store>`, and `localStorage <key>`. */
  everything(): Promise<Readonly<Record<string, string>>>;
  /** Makes a stored entry one of a newer format, as a newer version of the app would leave it. */
  makeNewer(profile: string, store: string, id: string): Promise<void>;
  /** Lays the person's database out again at a newer version, as a newer app would. */
  raiseLayout(profile: string): Promise<number>;
  /** Closes every connection this page holds. */
  closeAll(): void;
  /** Takes away the device's active-profile marker, as no command does: several people, none chosen. */
  forgetActive(): Promise<void>;
  /** Deletes a person's database, as a browser clearing site data does, leaving the device's list. */
  removeDatabase(profile: string): Promise<void>;
}

declare global {
  interface Window {
    /** Only on the harness page; the journeys wait for it before calling it. */
    readonly harness: Harness;
  }
}

const environment = browserEnvironment();
const kinds: readonly AnyKind[] = [...KINDS, NOTE, TALLY];
const storage = createStorage(environment, kinds);
let device: DeviceStore | null = null;
const sessions = new Map<ProfileId, { readonly person: PersonStore; readonly session: Session }>();

function profileOf(text: string): ProfileId {
  if (!isProfileId(text)) throw new Error('That is not a profile id.');
  return text;
}

async function deviceStore(): Promise<DeviceStore> {
  if (device !== null) return device;
  const opening = await storage.openDevice();
  if (opening.status !== 'open') throw new Error(`The device's database is ${opening.status}.`);
  device = opening.store;
  return device;
}

async function sessionFor(text: string): Promise<{ readonly person: PersonStore; readonly session: Session }> {
  const profile = profileOf(text);
  const known = sessions.get(profile);
  if (known !== undefined) return known;
  const store = await deviceStore();
  if (!(await store.state()).profiles.includes(profile)) throw new Error('That person is not on this device.');
  const opening = await storage.openPerson(profile, store.device);
  if (opening.status !== 'open') throw new Error(`The person's database is ${opening.status}.`);
  const { name } = await opening.store.read(readName);
  if (name === null) throw new Error('The person has no name that can be read.');
  const opened = {
    person: opening.store,
    session: new Session({ storage, device: store, person: opening.store, profile: { id: profile, name }, now: () => environment.now(), errors: new ErrorLog() }),
  };
  sessions.set(profile, opened);
  return opened;
}

function kindNamed(name: string): AnyKind {
  const kind = kinds.find((declared) => declared.kind === name);
  if (kind === undefined) throw new Error(`There is no kind ${name}.`);
  return kind;
}

async function perform(tx: WriteTx, step: Step): Promise<void> {
  switch (step.op) {
    case 'add': {
      tx.create(NOTE, { text: step.text });
      return;
    }
    case 'replace': {
      const seen = NOTE.entry.decode(step.seen, 'seen');
      if (!seen.ok) throw new Error(`${seen.problem.path} ${seen.problem.says}`);
      await tx.replace(NOTE, seen.value, { text: step.text });
      return;
    }
    case 'get': {
      await tx.get(NOTE, step.id);
      return;
    }
    case 'create': {
      tx.create(kindNamed(step.kind), step.content);
      return;
    }
    case 'theme': {
      await tx.setSetting('theme', step.theme, await tx.setting('theme'));
      return;
    }
    case 'wait': {
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
      return;
    }
    case 'throw': {
      throw new Error('The command stopped part-way.');
    }
  }
}

function commandOf(steps: readonly Step[]): Command<null> {
  return {
    name: 'journey',
    run: async (tx) => {
      for (const step of steps) await perform(tx, step);
      return null;
    },
  };
}

async function outcomeOf(work: () => Promise<Written<unknown>>): Promise<Outcome> {
  try {
    const written = await work();
    return { status: 'written', changes: written.changes.length, counter: written.counter };
  } catch (error) {
    if (error instanceof StorageRefused) return { status: 'refused', reason: error.reason };
    return { status: 'failed', name: error instanceof Error ? error.name : typeof error };
  }
}

function done(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.addEventListener('complete', () => {
      resolve();
    });
    transaction.addEventListener('abort', () => {
      reject(transaction.error ?? new Error('The transaction was aborted.'));
    });
  });
}

function rawOpen(name: string, version?: number, upgrade?: (database: IDBDatabase) => void): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = version === undefined ? indexedDB.open(name) : indexedDB.open(name, version);
    request.addEventListener('upgradeneeded', () => {
      upgrade?.(request.result);
    });
    request.addEventListener('success', () => {
      resolve(request.result);
    });
    request.addEventListener('error', () => {
      reject(request.error ?? new Error('The database did not open.'));
    });
  });
}

/** Every value in some of a database's stores, or in all of them, as stored, as text, by store. */
async function rawText(name: string, only?: readonly string[]): Promise<readonly (readonly [store: string, text: string])[]> {
  const database = await rawOpen(name);
  try {
    const stores = only ?? [...database.objectStoreNames];
    const transaction = database.transaction(stores, 'readonly');
    const requests = stores.map((store) => [store, transaction.objectStore(store).getAll()] as const);
    await done(transaction);
    return await Promise.all(requests.map(async ([store, { result }]) => [store, await asText(result)] as const));
  } finally {
    database.close();
  }
}

const harness: Harness = {
  async makePerson(person) {
    const store = await deviceStore();
    const { profiles } = await store.state();
    const made = await createProfile(
      storage,
      store,
      { ...person, timeZone: timeZoneOf('Asia/Kolkata') },
      environment.now(),
      (bytes) => environment.randomHex(bytes),
      profiles,
    );
    made.person.close();
    // The app has no way yet to add someone beside others (PLAN §5), so they are put back on the list here.
    for (const profile of profiles) await store.addProfile(profile);
    return made.profile.id;
  },

  async run(profile, steps) {
    const { session } = await sessionFor(profile);
    return outcomeOf(async () => session.run('journey', commandOf(steps)));
  },

  async undo(profile) {
    const { person, session } = await sessionFor(profile);
    return outcomeOf(async () => {
      if (!(await session.undoLast())) throw new Error('There was nothing to undo.');
      return { result: null, changes: [], counter: await person.counter() };
    });
  },

  async runFresh(profile, steps) {
    const store = await deviceStore();
    const opening = await storage.openPerson(profileOf(profile), store.device);
    if (opening.status !== 'open' && opening.status !== 'read-only') return { opening: opening.status, outcome: null };
    try {
      return { opening: opening.status, outcome: await outcomeOf(async () => opening.store.write(commandOf(steps))) };
    } finally {
      opening.store.close();
    }
  },

  async addMany(profile, prefix, count) {
    const { person } = await sessionFor(profile);
    const writes = Array.from({ length: count }, async (_unused, at) => outcomeOf(async () => person.write(commandOf([{ op: 'add', text: `${prefix} ${String(at)}` }]))));
    return Promise.all(writes);
  },

  async notes(profile) {
    const { person } = await sessionFor(profile);
    const listing = await person.read(async (tx) => tx.list(NOTE));
    return { entries: listing.entries.map((entry) => ({ id: entry.id, text: entry.text })), held: listing.held };
  },

  async seen(profile, id) {
    const { person } = await sessionFor(profile);
    return person.read(async (tx) => tx.get(NOTE, id));
  },

  async counter(profile) {
    const { person } = await sessionFor(profile);
    return person.counter();
  },

  async settings(profile) {
    const { person } = await sessionFor(profile);
    const snapshot = await person.read(async (tx) => tx.settings());
    return Object.fromEntries(snapshot.entries.map((entry) => [entry.id, entry.value]));
  },

  async opened(profile, name) {
    const { person } = await sessionFor(profile);
    return (await person.read(async (tx) => tx.list(kindNamed(name)))).entries;
  },

  async counts(profile) {
    const { person } = await sessionFor(profile);
    return (await person.census()).counts;
  },

  async snapshot(profile, stores) {
    return JSON.stringify(await rawText(personDatabaseName(profileOf(profile)), stores));
  },

  async everything() {
    const names = (await indexedDB.databases()).map((database) => database.name ?? '');
    const databases = await Promise.all(names.map(async (name) => (await rawText(name)).map(([store, text]) => [`${name} ${store}`, text] as const)));
    return Object.fromEntries([...databases.flat(), ...Object.entries(localStorage).map(([key, value]) => [`localStorage ${key}`, String(value)] as const)]);
  },

  async makeNewer(profile, store, id) {
    const database = await rawOpen(personDatabaseName(profileOf(profile)));
    try {
      const transaction = database.transaction(store, 'readwrite');
      const request = transaction.objectStore(store).get(id);
      request.addEventListener('success', () => {
        const stored: unknown = request.result;
        if (!isPlainObject(stored)) throw new Error('There is no such entry.');
        transaction.objectStore(store).put({ ...stored, v: Number(stored['v']) + 1 });
      });
      await done(transaction);
    } finally {
      database.close();
    }
  },

  async raiseLayout(profile) {
    harness.closeAll();
    const name = personDatabaseName(profileOf(profile));
    const current = await rawOpen(name);
    const next = current.version + 1;
    current.close();
    const raised = await rawOpen(name, next, (database) => {
      database.createObjectStore('future', { keyPath: 'id' });
    });
    raised.close();
    return next;
  },

  closeAll() {
    for (const { person } of sessions.values()) person.close();
    sessions.clear();
    device?.close();
    device = null;
  },

  async forgetActive() {
    harness.closeAll();
    const database = await rawOpen(DATABASES.device.name);
    try {
      const transaction = database.transaction(STORES.device, 'readwrite');
      transaction.objectStore(STORES.device).delete('active');
      await done(transaction);
    } finally {
      database.close();
    }
  },

  async removeDatabase(profile) {
    harness.closeAll();
    const request = indexedDB.deleteDatabase(personDatabaseName(profileOf(profile)));
    await new Promise<void>((resolve, reject) => {
      request.addEventListener('success', () => {
        resolve();
      });
      request.addEventListener('error', () => {
        reject(request.error ?? new Error('The database was not deleted.'));
      });
    });
  },
};

Reflect.set(window, 'harness', harness);
