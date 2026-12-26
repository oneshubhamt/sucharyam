/**
 * Operational markers: small entries the databases keep about themselves, never anyone's content
 * (`operational` and `device-only` in `contracts/data-architecture.ts`).
 *
 * In the device database's `device` store:
 * - `device`: this installation's device id and when it was first used;
 * - `active`: which profile is in use on this device;
 * - `persistence`: whether the browser agreed to keep the data, once it has been asked;
 * - `kept`: whose databases were kept when others took their place (a saved copy brought back, a fresh start), so
 *   that the person can go back to one. Nothing deletes them.
 *
 * The last two may be absent.
 *
 * In its `profiles` store, one line for each person whose data lives on this device: their random id and
 * nothing else. The list belongs to the device, not to anyone's library.
 *
 * In each person's `meta` store:
 * - `library`: whose database this is (the profile id, which doubles as the library id a second
 *   device adopts, DATA §2) and when it was made;
 * - `counter`: this device's change counter, raised once per committed save batch (DATA §2);
 * - `key`: the person's key (SECURITY §3), which is the browser's own object, so it is read in `data/sealing.ts`.
 *
 * Each is written in the same upgrade transaction that creates its store. Found missing later, it means
 * the database is damaged: start-up stops plainly rather than inventing a replacement (Revision Director).
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, list, literal, object, wholeNumber } from './codec.ts';
import { DEVICE_ID_CODEC, type DeviceId } from './device-id.ts';
import { readEntry, type Reading } from './kinds.ts';
import { PROFILE_ID_CODEC, type ProfileId } from './profile-id.ts';
import { ISO_INSTANT_CODEC, type IsoInstant } from './time.ts';

const FORMATS = FORMAT_LEDGER.markers;

export interface DeviceMarker {
  readonly key: 'device';
  readonly v: typeof FORMATS.device.current;
  readonly id: DeviceId;
  /** When this installation first started. */
  readonly at: IsoInstant;
}

export interface ActiveMarker {
  readonly key: 'active';
  readonly v: typeof FORMATS.active.current;
  readonly profile: ProfileId;
  readonly at: IsoInstant;
}

/** The browser's answer to `navigator.storage.persist()`, kept so that it is asked once (Firefox asks the person). */
export interface PersistenceMarker {
  readonly key: 'persistence';
  readonly v: typeof FORMATS.persistence.current;
  readonly granted: boolean;
  /** When it was asked. */
  readonly at: IsoInstant;
}

export interface LibraryMarker {
  readonly key: 'library';
  readonly v: typeof FORMATS.library.current;
  readonly library: ProfileId;
  /** When the database was made. */
  readonly at: IsoInstant;
}

export interface CounterMarker {
  readonly key: 'counter';
  readonly v: typeof FORMATS.counter.current;
  /** The device whose counter this is. */
  readonly device: DeviceId;
  /** How many save batches this device has committed to this database. */
  readonly value: number;
}

/** Someone whose database was kept when another took its place, and when that was. */
export interface KeptDatabase {
  readonly profile: ProfileId;
  readonly at: IsoInstant;
}

export interface KeptMarker {
  readonly key: 'kept';
  readonly v: typeof FORMATS.kept.current;
  readonly databases: readonly KeptDatabase[];
}

/** A line of the device's list of people. */
export interface ListedProfile {
  readonly id: ProfileId;
  readonly v: typeof FORMATS.listed.current;
}

const DEVICE_CODEC = object({ key: literal('device'), v: literal(FORMATS.device.current), id: DEVICE_ID_CODEC, at: ISO_INSTANT_CODEC });
const ACTIVE_CODEC = object({ key: literal('active'), v: literal(FORMATS.active.current), profile: PROFILE_ID_CODEC, at: ISO_INSTANT_CODEC });
const PERSISTENCE_CODEC = object({
  key: literal('persistence'),
  v: literal(FORMATS.persistence.current),
  granted: guarded((value): value is boolean => typeof value === 'boolean', 'is not true or false'),
  at: ISO_INSTANT_CODEC,
});
const LIBRARY_CODEC = object({ key: literal('library'), v: literal(FORMATS.library.current), library: PROFILE_ID_CODEC, at: ISO_INSTANT_CODEC });
const COUNTER_CODEC = object({
  key: literal('counter'),
  v: literal(FORMATS.counter.current),
  device: DEVICE_ID_CODEC,
  value: wholeNumber(0, Number.MAX_SAFE_INTEGER),
});

const KEPT_CODEC = object({
  key: literal('kept'),
  v: literal(FORMATS.kept.current),
  databases: list(object({ profile: PROFILE_ID_CODEC, at: ISO_INSTANT_CODEC }), PRODUCTION_LIMITS.keptDatabasesMax),
});

const LISTED_CODEC = object({ id: PROFILE_ID_CODEC, v: literal(FORMATS.listed.current) });

export function readDeviceMarker(raw: unknown): Reading<DeviceMarker> {
  return readEntry(FORMATS.device, DEVICE_CODEC, raw, 'device');
}

export function readActiveMarker(raw: unknown): Reading<ActiveMarker> {
  return readEntry(FORMATS.active, ACTIVE_CODEC, raw, 'active');
}

export function readPersistenceMarker(raw: unknown): Reading<PersistenceMarker> {
  return readEntry(FORMATS.persistence, PERSISTENCE_CODEC, raw, 'persistence');
}

export function readKeptMarker(raw: unknown): Reading<KeptMarker> {
  return readEntry(FORMATS.kept, KEPT_CODEC, raw, 'kept');
}

export function readLibraryMarker(raw: unknown): Reading<LibraryMarker> {
  return readEntry(FORMATS.library, LIBRARY_CODEC, raw, 'library');
}

export function readCounterMarker(raw: unknown): Reading<CounterMarker> {
  return readEntry(FORMATS.counter, COUNTER_CODEC, raw, 'counter');
}

export function readListedProfile(raw: unknown): Reading<ListedProfile> {
  return readEntry(FORMATS.listed, LISTED_CODEC, raw, 'listed');
}
