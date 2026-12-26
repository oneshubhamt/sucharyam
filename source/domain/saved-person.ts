/**
 * Everything the app holds about one person (PLAN §14): what a saved copy has in it, and what a person's database is made
 * from when one is brought back. Every entry is as it was stored, its id, its times and its version vector included.
 *
 * A copy is checked whole before anything is made from it, each entry by the codec of its own kind: one that this version
 * cannot read, an id used twice, or no name or look for the app, refuses all of it.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { isPlainObject, list, object, wholeNumber, type Codec } from './codec.ts';
import type { DeviceId } from './device-id.ts';
import { latestOf, type Envelope, type Rev } from './envelope.ts';
import type { FileReading } from './file-outline.ts';
import { readKind, type AnyKind, type HeldWhy, type Reading } from './kinds.ts';
import { PROFILE } from './profile.ts';
import { completeSettings, isSettingKey, readSetting, type SettingEntry } from './settings.ts';
import { ISO_INSTANT_CODEC, type IsoInstant } from './time.ts';

export interface Entries {
  readonly records: readonly Envelope[];
  readonly facts: readonly Envelope[];
  readonly settings: readonly SettingEntry[];
}

export interface SavedPerson extends Entries {
  readonly saved: IsoInstant;
  /** How many entries could not be read when it was saved, and so are not in it. */
  readonly leftOut: number;
}

const ANYTHING: Codec<unknown> = { decode: (value) => ({ ok: true, value }) };
/** Entries not read yet: `readEntries` reads each by its own codec. */
export const ENTRIES = list(ANYTHING, PRODUCTION_LIMITS.fileEntriesMax);
const CONTENT = object({ saved: ISO_INSTANT_CODEC, leftOut: wholeNumber(0, PRODUCTION_LIMITS.fileEntriesMax), records: ENTRIES, facts: ENTRIES, settings: ENTRIES });

const UNREAD: Readonly<Record<HeldWhy, 'newer' | 'damaged'>> = { 'newer-format': 'newer', 'unknown-kind': 'newer', unreadable: 'damaged' };

/** Entries read by their own codecs; the first that cannot be, or that has another's id, refuses them all. */
export function readEntries<E extends Envelope>(raws: readonly unknown[], read: (raw: unknown) => Reading<E>): FileReading<readonly E[]> {
  const entries = new Map<string, E>();
  for (const raw of raws) {
    const reading = read(raw);
    if (reading.status === 'held') return { status: UNREAD[reading.held.why] };
    if (entries.has(reading.entry.id)) return { status: 'damaged' };
    entries.set(reading.entry.id, reading.entry);
  }
  return { status: 'read', value: [...entries.values()] };
}

const heldAs = (why: HeldWhy): Reading<never> => ({ status: 'held', held: { id: null, kind: null, v: null, why, problem: null } });
/** An entry of a kind that is not here: from a newer version if it says what it is, and otherwise no entry at all. */
const unknown = (name: unknown): Reading<never> => heldAs(typeof name === 'string' ? 'unknown-kind' : 'unreadable');
const fieldOf = (raw: unknown, field: 'id' | 'kind'): unknown => (isPlainObject(raw) ? raw[field] : undefined);

/** Whether an entry with this vector can be written again: its counters far from the last number there is, with room for this device. */
const canGoOn = (rev: Rev): boolean => {
  const counters = Object.values(rev);
  return counters.length < PRODUCTION_LIMITS.versionVectorMaxDevices && counters.every((counter) => counter <= PRODUCTION_LIMITS.savedCounterMax);
};

/** What a saved copy holds, as this version's table of `kinds` reads it. */
export function readSavedPerson(raw: unknown, kinds: readonly AnyKind[]): FileReading<SavedPerson> {
  const content = CONTENT.decode(raw, 'saved');
  if (!content.ok) return { status: 'damaged' };
  const { saved, leftOut } = content.value;
  const inStore = (store: 'records' | 'facts') => (entry: unknown): Reading<Envelope> => {
    const name = fieldOf(entry, 'kind');
    const kind = kinds.find((one) => one.kind === name);
    if (kind === undefined) return unknown(name);
    return kind.store === store ? readKind(kind, entry) : heldAs('unreadable');
  };
  const records = readEntries(content.value.records, inStore('records'));
  if (records.status !== 'read') return records;
  const facts = readEntries(content.value.facts, inStore('facts'));
  if (facts.status !== 'read') return facts;
  const settings = readEntries(content.value.settings, (entry): Reading<SettingEntry> => {
    const key = fieldOf(entry, 'id');
    return isSettingKey(key) ? readSetting(key, entry) : unknown(key);
  });
  if (settings.status !== 'read') return settings;
  const person = { saved, leftOut, records: records.value, facts: facts.value, settings: settings.value };
  if (![...person.records, ...person.facts, ...person.settings].every(({ rev }) => canGoOn(rev))) return { status: 'damaged' };
  return nameIn(person) === null || completeSettings(person.settings) === null ? { status: 'damaged' } : { status: 'read', value: person };
}

/** The person's name among these entries. */
export function nameIn({ records }: Entries): string | null {
  const names = records.map((entry) => readKind(PROFILE, entry)).flatMap((reading) => (reading.status === 'read' ? [reading.entry] : []));
  return latestOf(names)?.name ?? null;
}

/** The highest change counter this device has written in any of these entries, so that its next is higher than all of them. */
export function counterIn({ records, facts, settings }: Entries, device: DeviceId): number {
  let highest = 0;
  for (const entries of [records, facts, settings]) for (const { rev } of entries) highest = Math.max(highest, rev[device] ?? 0);
  return highest;
}
