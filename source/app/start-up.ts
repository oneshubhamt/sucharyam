/**
 * Start-up (DATA §2; Study Director's fail-closed rule): the device's database says who is using the
 * app, and that person's database says how the app looks. The startup mirror is never read here: it
 * only gave the first paint, and it is rewritten from the truth once the truth is known.
 *
 * - Nothing on the device and nothing known before: the first run.
 * - Nothing on the device, or a person's database gone, while the storage-health marker says data
 *   existed: the browser cleared it, and start-up says so plainly rather than starting afresh.
 * - People on the device's list that this version cannot read, and none it can: start-up stops, and never
 *   takes it for a first run.
 * - A database that is damaged or has lost its key, laid out by an older version, blocked or unreachable: start-up stops
 *   and says which, and changes nothing.
 */

import type { ProfileEntry } from '../domain/profile.ts';
import { isProfileId, type ProfileId } from '../domain/profile-id.ts';
import { completeSettings, type SettingKey, type SettingValues } from '../domain/settings.ts';
import type { DeviceState, DeviceStore, MirrorRepair, Opening, PersonStore, StoragePort } from '../domain/store.ts';
import { mirrorFrom } from './mirror.ts';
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

export type StopReason = 'damaged' | 'old-layout' | 'blocked' | 'unavailable' | 'missing';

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
  | (Ready & {
      readonly profile: ProfileEntry;
      readonly settings: SettingValues;
      /** What repairing the mirror did. */
      readonly mirror: MirrorRepair;
    })
  /** The person's name or a setting is held, or a setting is missing: nothing is guessed, and no mirror written. */
  | (Ready & { readonly profile: Pick<ProfileEntry, 'id'>; readonly settings: null; readonly mirror: null })
  /** Several profiles and none chosen: the "Who's using?" switcher's job (PLAN §14). Those that could not be opened are left out. */
  | { readonly status: 'choose'; readonly device: DeviceStore; readonly profiles: readonly ProfileEntry[] }
  /** The browser removed data that existed here. */
  | { readonly status: 'cleared'; readonly device: DeviceStore; readonly lost: readonly ProfileId[] }
  | { readonly status: 'stopped'; readonly where: 'device' | 'person'; readonly reason: StopReason; readonly detail: string };

/** An opening that carries no store: why the database could not be used. */
type Failed = Exclude<Opening<unknown>, { readonly store: unknown }>;

function detailOf(opening: Failed): string {
  if (opening.status === 'damaged' || opening.status === 'unavailable') return opening.why;
  if (opening.status === 'old-layout') return `layout ${String(opening.layout)}`;
  if (opening.status === 'blocked') return 'another tab or the browser holds the database';
  return 'the database is not there';
}

function stopped(where: 'device' | 'person', opening: Failed): StartUp {
  return { status: 'stopped', where, reason: opening.status, detail: detailOf(opening) };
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
  return stopped('person', opening);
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
    return stopped('person', NAMELESS);
  }
  const held = [...snapshot.held, ...(nameHeld ? (['name'] as const) : [])];
  const settings = completeSettings(snapshot.entries);
  if (held.length > 0) notices.push('settings-held');
  else if (settings === null) notices.push('settings-incomplete');
  const ready = { status: 'ready', device, person, held, notices } as const;
  if (name === null || settings === null) return { ...ready, profile: { id }, settings: null, mirror: null };
  return { ...ready, profile: { id, name }, settings, mirror: storage.repairMirror(mirrorFrom(settings, id)) };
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
    if (name === null) first ??= stopped('person', NAMELESS);
    else profiles.push({ id, name });
  }
  return profiles.length === 0 && first !== null ? first : { status: 'choose', device, profiles };
}

export async function startUp(storage: StoragePort): Promise<StartUp> {
  const saved = savedBefore(storage);
  const deviceOpening = await storage.openDevice();
  if (deviceOpening.status !== 'open' && deviceOpening.status !== 'read-only') return stopped('device', deviceOpening);
  const device = deviceOpening.store;
  const notices: StartNotice[] = deviceOpening.status === 'read-only' ? ['device-read-only'] : [];
  const state = await device.state();

  if (state.profiles.length === 0) {
    if (state.held > 0) return stopped('device', { status: 'damaged', why: "This version cannot read the device's list of people." });
    if (saved.size > 0) return { status: 'cleared', device, lost: [...saved.keys()].sort() };
    return { status: 'first-run', device, state };
  }
  // The only one on the list is taken, but not while there is someone on it who cannot be read: it may be the other's turn.
  const [only] = state.profiles;
  const active = state.active ?? (state.profiles.length === 1 && state.held === 0 ? only : undefined);
  if (active === undefined) return choose(storage, device, state.profiles, saved);
  return openActive(storage, device, active, saved, notices);
}
