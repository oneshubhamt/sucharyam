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
 * - **Newer** layouts are opened as they are, read through the stores this version knows, and never
 *   written. **Older** layouts this version has no upgrade for are left exactly as they are.
 */

import { DATABASES, STORES } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import type { Codec } from '../domain/codec.ts';
import type { DeviceId } from '../domain/device-id.ts';
import { stampRev, type Envelope } from '../domain/envelope.ts';
import type { AnyKind } from '../domain/kinds.ts';
import { readCounterMarker, readLibraryMarker, type CounterMarker, type LibraryMarker } from '../domain/markers.ts';
import { PROFILE } from '../domain/profile.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import { settingEntryCodec, SETTING_FORMAT, SETTING_KEYS } from '../domain/settings.ts';
import { StorageRefused, type FirstEntries, type Opening, type PersonStore } from '../domain/store.ts';
import type { StorageEnvironment } from './environment.ts';
import { createStores, hasLayout, openDatabase, readOne, type StoreName } from './idb.ts';
import type { Notices } from './notices.ts';
import { IdbPersonStore } from './person-store.ts';
import { makeKey, openKey } from './sealing.ts';
import { noteGoodWrite } from './storage-health.ts';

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

/** What is wrong with a database's layout or its markers, or `null`. */
async function check(database: IDBDatabase, profile: ProfileId): Promise<string | null> {
  if (!hasLayout(database, PERSON_STORES)) return 'is missing a store or an index';
  const transaction = database.transaction(STORES.meta, 'readonly');
  const meta = transaction.objectStore(STORES.meta);
  const [library, counter] = await Promise.all([readOne(meta, 'library'), readOne(meta, 'counter')]);
  const libraryReading = readLibraryMarker(library);
  if (libraryReading.status !== 'read') return 'has lost the marker that says whose it is';
  if (libraryReading.entry.library !== profile) return 'belongs to another profile';
  if (readCounterMarker(counter).status !== 'read') return 'has lost its change counter';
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
  if (sealer === null) {
    database.close();
    return { status: 'damaged', why: `This person's database ${damage ?? 'has lost its key, or its key does not work'}.` };
  }
  const store = new IdbPersonStore({ database, profile, device, access, sealer, ...context });
  return access === 'read-only' ? { status: 'read-only', store, layout: database.version } : { status: 'open', store };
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
  const outcome = await openDatabase(environment, personDatabaseName(profile), LAYOUT.current, (database, transaction, from) => {
    if (from !== 0) return 'refuse';
    createStores(database, PERSON_STORES);
    const library: LibraryMarker = { key: 'library', v: FORMAT_LEDGER.markers.library.current, library: profile, at };
    const counter: CounterMarker = { key: 'counter', v: FORMAT_LEDGER.markers.counter.current, device, value: FIRST_BATCH };
    transaction.objectStore(STORES.meta).add(library);
    transaction.objectStore(STORES.meta).add(counter);
    transaction.objectStore(STORES.meta).add(marker);
    transaction.objectStore(STORES.records).add(sealedName);
    for (const setting of sealedSettings) transaction.objectStore(STORES.settings).add(setting);
    return 'create';
  });
  if (outcome.status !== 'opened') {
    throw new Error(`The new person's database could not be created (${outcome.status}).`);
  }
  if (!outcome.created) {
    outcome.database.close();
    throw new Error('A database for this profile is already there, so it was not created again.');
  }
  noteGoodWrite(environment, device, profile, FIRST_BATCH, at);
  return new IdbPersonStore({ database: outcome.database, profile, device, access: 'read-write', sealer, ...context });
}
