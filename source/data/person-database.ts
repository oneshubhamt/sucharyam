/**
 * Opening and creating a person's database, `sucharyam~<profile id>` (DATA §2).
 *
 * - **Created** whole, in its one upgrade transaction: the stores and indexes, the person's key, the
 *   `library` and `counter` markers, their name and every setting, so a half-made database never exists. The key
 *   is made, and everything encrypted with it, before the database is opened. No key is made anywhere else.
 * - **Opened** only if it is there. A person on the device's list whose database is gone is reported
 *   `missing`, never silently re-created empty: the browser removed it, and start-up says so.
 * - **Checked** on opening: its layout, the markers that creation wrote, and that the key works. A marker found
 *   missing, or a key that does not work, means damage, and start-up stops plainly rather than inventing one
 *   (Revision Director; SECURITY §3).
 * - **Restored** from a saved copy into a database of its own, never into one that is there: its stores and markers
 *   in the upgrade transaction, then every entry in one more, since a year of them would outlast the time an opening may
 *   take. Nobody is on the device's list for it until it is whole.
 * - **Newer** layouts are opened as they are, read through the stores this version knows, and never
 *   written. **Older** layouts this version has no upgrade for are left exactly as they are.
 */

import { DATABASES, STORES } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import type { Codec } from '../domain/codec.ts';
import type { DeviceId } from '../domain/device-id.ts';
import { stampRev, type Envelope } from '../domain/envelope.ts';
import type { AnyKind } from '../domain/kinds.ts';
import { counterIn, type Entries } from '../domain/saved-person.ts';
import { SEALED_SHAPES, type SealedEntry, type SealedStore } from '../domain/sealed.ts';
import { readCounterMarker, readLibraryMarker, type CounterMarker, type LibraryMarker } from '../domain/markers.ts';
import { PROFILE } from '../domain/profile.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import { settingEntryCodec, SETTING_FORMAT, SETTING_KEYS } from '../domain/settings.ts';
import { StorageRefused, type FirstEntries, type Opening, type PersonStore } from '../domain/store.ts';
import { instantText, type IsoInstant } from '../domain/time.ts';
import type { StorageEnvironment } from './environment.ts';
import { abortQuietly, createStores, hasLayout, openDatabase, readOne, requestResult, transactionDone, type StoreName } from './idb.ts';
import type { Notices } from './notices.ts';
import { IdbPersonStore } from './person-store.ts';
import { makeKey, openKey, type KeyMarker, type Sealer } from './sealing.ts';
import { highestSaved, noteGoodWrite } from './storage-health.ts';

const PERSON_STORES: readonly StoreName[] = DATABASES.person.stores;
const LAYOUT = FORMAT_LEDGER.layouts.person;

export function personDatabaseName(profile: ProfileId): string {
  return `${DATABASES.person.name}${profile}`;
}

/** The first counter value: creating the database is the person's first save batch. */
const FIRST_BATCH = 1;

interface Context {
  readonly environment: StorageEnvironment;
  readonly notices: Notices;
  readonly kinds: readonly AnyKind[];
}

/** An entry the database is created with, checked by its codec. */
function firstEntry(codec: Codec<Envelope>, entry: Envelope & Readonly<Record<string, unknown>>): Envelope {
  const checked = codec.decode(entry, entry.kind);
  if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
  return checked.value;
}

/** What is wrong with a database's layout or its markers, or `null`; `newer` if a newer version of the app wrote one of them. */
async function check(database: IDBDatabase, profile: ProfileId): Promise<string | null> {
  if (!hasLayout(database, PERSON_STORES)) return 'is missing a store or an index';
  const transaction = database.transaction(STORES.meta, 'readonly');
  const meta = transaction.objectStore(STORES.meta);
  const [library, counter] = await Promise.all([readOne(meta, 'library'), readOne(meta, 'counter')]);
  const [libraryReading, counterReading] = [readLibraryMarker(library), readCounterMarker(counter)];
  if ([libraryReading, counterReading].some((reading) => reading.status === 'held' && reading.held.why === 'newer-format')) return 'newer';
  if (libraryReading.status !== 'read') return 'has lost the marker that says whose it is';
  if (libraryReading.entry.library !== profile) return 'belongs to another profile';
  if (counterReading.status !== 'read') return 'has lost its change counter';
  return null;
}

/** Opens a person's database if it is there. */
export async function openPersonDatabase(
  context: Context,
  profile: ProfileId,
  device: DeviceId,
): Promise<Opening<PersonStore>> {
  const name = personDatabaseName(profile);
  let outcome = await openDatabase(context.environment, name, LAYOUT.current, () => 'refuse');
  let access: 'read-write' | 'read-only' = 'read-write';
  if (outcome.status === 'newer') {
    access = 'read-only';
    outcome = await openDatabase(context.environment, name, undefined, () => 'refuse');
  }
  switch (outcome.status) {
    case 'opened':
      break;
    case 'refused':
      return outcome.from === 0 ? { status: 'missing' } : { status: 'old-layout', layout: outcome.from };
    case 'newer':
    case 'timeout':
    case 'blocked':
      return { status: 'blocked' };
    case 'error':
      return { status: 'unavailable', why: outcome.why };
  }
  const { database } = outcome;
  const damage = await check(database, profile);
  const sealer = damage === null ? await openKey(context.environment, database, profile) : null;
  if (damage === 'newer' || sealer === 'newer') {
    database.close();
    return { status: 'old-layout', layout: database.version };
  }
  if (sealer === null) {
    database.close();
    return damage === null ? { status: 'no-key' } : { status: 'damaged', why: `This person's database ${damage}.` };
  }
  const store = new IdbPersonStore({ database, profile, device, access, sealer, ...context });
  return access === 'read-only' ? { status: 'read-only', store, layout: database.version } : { status: 'open', store };
}

/** What a person's database is made with, besides its first entries. */
interface Making {
  readonly profile: ProfileId;
  readonly at: IsoInstant;
  readonly counter: Pick<CounterMarker, 'device' | 'value'>;
  readonly key: KeyMarker;
}

type Sealing = readonly (readonly [store: SealedStore, entry: SealedEntry])[];

/** Makes a database that is not there yet, with its markers and `first` entries, all in its upgrade transaction. */
async function makeDatabase(environment: StorageEnvironment, { profile, at, counter, key }: Making, first: Sealing): Promise<IDBDatabase> {
  const library: LibraryMarker = { key: 'library', v: FORMAT_LEDGER.markers.library.current, library: profile, at };
  const count: CounterMarker = { key: 'counter', v: FORMAT_LEDGER.markers.counter.current, ...counter };
  const outcome = await openDatabase(environment, personDatabaseName(profile), LAYOUT.current, (database, transaction, from) => {
    if (from !== 0) return 'refuse';
    createStores(database, PERSON_STORES);
    for (const marker of [library, count, key]) transaction.objectStore(STORES.meta).add(marker);
    for (const [store, entry] of first) transaction.objectStore(store).add(entry);
    return 'create';
  });
  if (outcome.status !== 'opened') {
    throw new Error(`The new person's database could not be created (${outcome.status}).`);
  }
  if (!outcome.created) {
    outcome.database.close();
    throw new Error('A database for this profile is already there, so it was not created again.');
  }
  return outcome.database;
}

/**
 * Creates a person's database with their key, name and settings, all in its upgrade transaction. Refuses if
 * the database is already there: an existing person is never written over.
 */
export async function createPersonDatabase(
  context: Context,
  profile: ProfileId,
  device: DeviceId,
  { name, settings, at }: FirstEntries,
): Promise<PersonStore> {
  const { environment } = context;
  const { sealer, marker } = await makeKey(environment, profile);
  const rev = stampRev(null, device, FIRST_BATCH);
  const named = firstEntry(PROFILE.entry, { id: environment.randomUUID(), kind: PROFILE.kind, v: PROFILE.format.current, at, rev, name });
  const sealedName = await sealer.sealEntry(STORES.records, named, PROFILE.longest);
  const sealedSettings = await Promise.all(
    SETTING_KEYS.map(async (key) => {
      const setting = { id: key, kind: 'setting', v: SETTING_FORMAT.current, at, rev, value: settings[key] };
      return sealer.sealEntry(STORES.settings, firstEntry(settingEntryCodec(key), setting), {});
    }),
  );
  const making = { profile, at, counter: { device, value: FIRST_BATCH }, key: marker };
  const database = await makeDatabase(environment, making, [[STORES.records, sealedName], ...sealedSettings.map((entry) => [STORES.settings, entry] as const)]);
  noteGoodWrite(environment, device, profile, FIRST_BATCH);
  return new IdbPersonStore({ database, profile, device, access: 'read-write', sealer, ...context });
}

async function sealAll(sealer: Sealer, kinds: readonly AnyKind[], { records, facts, settings }: Entries): Promise<Sealing> {
  const longest = new Map(kinds.map((kind) => [kind.kind, kind.longest]));
  const from = async (store: SealedStore, entries: readonly Envelope[]): Promise<Sealing> =>
    Promise.all(entries.map(async (entry) => [store, await sealer.sealEntry(store, entry, longest.get(entry.kind) ?? {})] as const));
  return (await Promise.all([from(STORES.records, records), from(STORES.facts, facts), from(STORES.settings, settings)])).flat();
}

/** Puts every entry of a new database in, in one transaction. */
async function fill(database: IDBDatabase, sealed: Sealing): Promise<void> {
  const transaction = database.transaction([STORES.records, STORES.facts, STORES.settings], 'readwrite', { durability: 'strict' });
  const done = transactionDone(transaction);
  void done.catch(() => undefined);
  try {
    for (const [store, entry] of sealed) {
      const checked = SEALED_SHAPES[store].decode(entry, store);
      if (!checked.ok) throw new Error(`An entry that is not sealed is never stored: ${checked.problem.path} ${checked.problem.says}.`);
      transaction.objectStore(store).add(checked.value);
    }
  } catch (error) {
    abortQuietly(transaction);
    throw error;
  }
  await done;
}

/**
 * Makes a person's database from what a saved copy holds, sealed with a new key of its own. If it cannot be made whole,
 * or `adopt` fails to put it to use, it is taken away again.
 */
export async function restorePersonDatabase({ environment, kinds }: Context, profile: ProfileId, device: DeviceId, saved: Entries, adopt: () => Promise<void>): Promise<void> {
  const { sealer, marker } = await makeKey(environment, profile);
  const sealed = await sealAll(sealer, kinds, saved);
  const value = Math.max(counterIn(saved, device), highestSaved(environment, device)) + 1;
  const at = instantText(environment.now());
  const database = await makeDatabase(environment, { profile, at, counter: { device, value }, key: marker }, []);
  try {
    await fill(database, sealed);
    database.close();
    await adopt();
  } catch (error) {
    database.close();
    await requestResult(environment.indexedDB.deleteDatabase(personDatabaseName(profile))).catch(() => undefined);
    throw error;
  }
  noteGoodWrite(environment, device, profile, value);
}
