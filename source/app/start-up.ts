/**
 * Start-up (DATA §2; Study Director's fail-closed rule): the device's database says who is using the
 * app, and that person's database says how the app looks. The word that said light or dark for the first
 * paint is never read here; it is written again from the truth.
 *
 * - Nothing on the device and nothing known before: the first run.
 * - Nothing on the device, or a person's database gone, while the storage-health marker says data
 *   existed: the browser cleared it, and start-up says so plainly rather than starting afresh. But if the
 *   person's database is there and only the list has lost them, they are put back on it.
 * - People on the device's list that this version cannot read, and none it can: start-up stops, and never
 *   takes it for a first run.
 * - A database that is damaged or has lost its key, laid out by an older version, blocked or unreachable:
 *   start-up stops and says which, and changes nothing. Where it will not open however often it is tried, the person can
 *   put a saved copy, or a fresh start, in its place; it is kept.
 */

import type { ProfileEntry } from '../domain/profile.ts';
import { isProfileId, type ProfileId } from '../domain/profile-id.ts';
import { completeSettings, type SettingKey, type SettingValues } from '../domain/settings.ts';
import type { DeviceState, DeviceStore, Opening, PersonStore, StoragePort } from '../domain/store.ts';
import { readName } from './profiles.ts';

/** Something start-up found that the person should be told, once, in plain words. */
export type StartNotice =
  /** This person's database was written by a newer version: it is read, never written. */
  | 'read-only'
  /** The device's database was written by a newer version. */
  | 'device-read-only'
  /** The database holds fewer saves than this device last made: the browser rolled it back. */
  | 'behind'
  /** Some settings, or the person's name, are in a newer format, so they are held. */
  | 'settings-held'
  /** Some settings are missing, so the app cannot say how it should look. */
  | 'settings-incomplete';

export type StopReason = 'damaged' | 'no-key' | 'old-layout' | 'blocked' | 'unavailable' | 'missing';

interface Ready {
  readonly status: 'ready';
  readonly device: DeviceStore;
  readonly person: PersonStore;
  /** What is there but cannot be read. */
  readonly held: readonly (SettingKey | 'name')[];
  readonly notices: readonly StartNotice[];
}

export type StartUp =
  | { readonly status: 'first-run'; readonly device: DeviceStore; readonly state: DeviceState }
  | (Ready & { readonly profile: ProfileEntry; readonly settings: SettingValues })
  /** The person's name or a setting is held, or a setting is missing: nothing is guessed. */
  | (Ready & { readonly profile: Pick<ProfileEntry, 'id'>; readonly settings: null })
  /** Several profiles and none chosen: the "Who's using?" switcher's job (PLAN §14). Those that could not be opened are left out. */
  | { readonly status: 'choose'; readonly device: DeviceStore; readonly profiles: readonly ProfileEntry[] }
  /** The browser removed data that existed here. */
  | ({ readonly status: 'cleared' } & Lost)
  | {
      readonly status: 'stopped';
      readonly where: 'device' | 'person';
      readonly reason: StopReason;
      readonly detail: string;
      /** Whose place someone else may take, where trying again cannot help; `null` where it can. */
      readonly over: Lost | null;
    };

/** People whose data is gone, or will not open. */
export interface Lost {
  readonly device: DeviceStore;
  readonly lost: readonly ProfileId[];
}

/** An opening that carries no store: why the database could not be used. */
type Failed = Exclude<Opening<unknown>, { readonly store: unknown }>;

function detailOf(opening: Failed): string {
  if (opening.status === 'damaged' || opening.status === 'unavailable') return opening.why;
  if (opening.status === 'old-layout') return `layout ${String(opening.layout)}`;
  if (opening.status === 'blocked') return 'another tab or the browser holds the database';
  if (opening.status === 'no-key') return 'the key is gone or does not work';
  return 'the database is not there';
}

function stopped(where: 'device' | 'person', opening: Failed, over: Lost | null = null): StartUp {
  return { status: 'stopped', where, reason: opening.status, detail: detailOf(opening), over };
}

/** A person's database did not open. Where it is there and may yet open, nobody takes its place. */
function personStopped(device: DeviceStore, id: ProfileId, opening: Failed): StartUp {
  const never = opening.status === 'damaged' || opening.status === 'no-key' || opening.status === 'missing';
  return stopped('person', opening, never && device.access === 'read-write' ? { device, lost: [id] } : null);
}

/** The profiles the storage-health marker says had data saved on this device, and their counters. */
function savedBefore(storage: StoragePort): ReadonlyMap<ProfileId, number> {
  const reading = storage.readHealth();
  if (reading.status !== 'read') return new Map();
  const saved = new Map<ProfileId, number>();
  for (const [id, line] of Object.entries(reading.value.profiles)) {
    if (isProfileId(id)) saved.set(id, line.counter);
  }
  return saved;
}

/** Why start-up cannot go on with a person's database. */
function notOpened(device: DeviceStore, id: ProfileId, opening: Failed, saved: ReadonlyMap<ProfileId, number>): StartUp {
  if (opening.status === 'missing' && saved.has(id)) return { status: 'cleared', device, lost: [id] };
  return personStopped(device, id, opening);
}

const NAMELESS: Failed = { status: 'damaged', why: "This person's database has lost their name." };

async function openActive(
  storage: StoragePort,
  device: DeviceStore,
  id: ProfileId,
  saved: ReadonlyMap<ProfileId, number>,
  notices: StartNotice[],
): Promise<StartUp> {
  const opening = await storage.openPerson(id, device.device);
  if (opening.status !== 'open' && opening.status !== 'read-only') return notOpened(device, id, opening, saved);
  const person = opening.store;
  if (opening.status === 'read-only') notices.push('read-only');

  const lastSaved = saved.get(id);
  if (lastSaved !== undefined && (await person.counter()) < lastSaved) notices.push('behind');

  const [snapshot, { name, held: nameHeld }] = await person.read(async (tx) => Promise.all([tx.settings(), readName(tx)]));
  if (name === null && !nameHeld) {
    person.close();
    return personStopped(device, id, NAMELESS);
  }
  const held = [...snapshot.held, ...(nameHeld ? (['name'] as const) : [])];
  const settings = completeSettings(snapshot.entries);
  if (held.length > 0) notices.push('settings-held');
  else if (settings === null) notices.push('settings-incomplete');
  const ready = { status: 'ready', device, person, held, notices } as const;
  if (name === null || settings === null) return { ...ready, profile: { id }, settings: null };
  storage.keepStartupTheme(settings.theme);
  return { ...ready, profile: { id, name }, settings };
}

/** Offers everyone whose name can be read, each from their own database; if no one's can, says why the first could not. */
async function choose(
  storage: StoragePort,
  device: DeviceStore,
  ids: readonly ProfileId[],
  saved: ReadonlyMap<ProfileId, number>,
): Promise<StartUp> {
  const profiles: ProfileEntry[] = [];
  let first: StartUp | null = null;
  for (const id of ids) {
    const opening = await storage.openPerson(id, device.device);
    if (opening.status !== 'open' && opening.status !== 'read-only') {
      first ??= notOpened(device, id, opening, saved);
      continue;
    }
    const { name } = await opening.store.read(readName);
    opening.store.close();
    if (name === null) first ??= personStopped(device, id, NAMELESS);
    else profiles.push({ id, name });
  }
  return profiles.length === 0 && first !== null ? first : { status: 'choose', device, profiles };
}

/**
 * Puts back on the device's list whoever has data here though the list is empty: a first run that was cut off after
 * their database was made, or a list that the browser lost alone. If a database may be there but cannot be asked for
 * now, start-up stops rather than say that anything was cleared.
 */
async function unlisted(storage: StoragePort, device: DeviceStore, ids: readonly ProfileId[]): Promise<ProfileId[] | StartUp> {
  const there: ProfileId[] = [];
  for (const id of ids) {
    const opening = await storage.openPerson(id, device.device);
    if (opening.status === 'missing') continue;
    if (opening.status === 'blocked' || opening.status === 'unavailable') return stopped('person', opening);
    if (opening.status === 'open' || opening.status === 'read-only') opening.store.close();
    there.push(id);
  }
  if (device.access === 'read-write') for (const id of there) await device.addProfile(id);
  return there;
}

export async function startUp(storage: StoragePort): Promise<StartUp> {
  const saved = savedBefore(storage);
  const deviceOpening = await storage.openDevice();
  if (deviceOpening.status !== 'open' && deviceOpening.status !== 'read-only') return stopped('device', deviceOpening);
  const device = deviceOpening.store;
  const notices: StartNotice[] = deviceOpening.status === 'read-only' ? ['device-read-only'] : [];
  const state = await device.state();

  let { profiles } = state;
  if (profiles.length === 0) {
    if (state.held > 0) return stopped('device', { status: 'damaged', why: "This version cannot read the device's list of people." });
    if (saved.size === 0) return { status: 'first-run', device, state };
    const there = await unlisted(storage, device, [...saved.keys()].sort());
    if (!Array.isArray(there)) return there;
    if (there.length === 0) return { status: 'cleared', device, lost: [...saved.keys()].sort() };
    profiles = there;
  }
  // The only one on the list is taken, but not while there is someone on it who cannot be read: it may be the other's turn.
  const [only] = profiles;
  const active = state.active ?? (profiles.length === 1 && state.held === 0 ? only : undefined);
  if (active === undefined) return choose(storage, device, profiles, saved);
  return openActive(storage, device, active, saved, notices);
}
