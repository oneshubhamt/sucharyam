/**
 * The ports between the app and the data layer (BUILD §1, rules 2 and 4). `app/` may not import
 * `data/`, and `data/` may not import `app/`; both may import `domain/`, so the interfaces live here.
 * The composition root (`source/root.ts`) hands the data layer's implementations to the app.
 *
 * Writing has one path (DATA §2): a command reads and decides, and what it writes is made in one
 * transaction, whole or not at all, every value checked by its kind's codec, and only if nothing changed
 * since it read. A screen never writes; it asks the app to run a command.
 */

import type { ChangeNotice } from './change-notice.ts';
import type { Theme } from './choices.ts';
import type { CopyCode } from './copy-code.ts';
import type { DeviceId } from './device-id.ts';
import type { Envelope } from './envelope.ts';
import type { FileReading } from './file-outline.ts';
import type { Held, KindDeclaration } from './kinds.ts';
import type { LocalReading } from './local-marker.ts';
import type { KeptDatabase } from './markers.ts';
import type { ProfileId } from './profile-id.ts';
import type { Entries, SavedPerson } from './saved-person.ts';
import type { SettingEntry, SettingKey, SettingValues } from './settings.ts';
import type { StorageHealthMarker } from './storage-health.ts';
import type { StudyExport } from './study-export.ts';
import type { IsoDay, IsoInstant } from './time.ts';

/** Why the data layer refused to do something. Each says where, never what anyone wrote. */
export type RefusalReason =
  /** Something changed since it was read: newer work is never overwritten (data rule 2). */
  | 'stale'
  /** The entry is in a format this version cannot read, so it is held, not changed (data rule 4). */
  | 'held'
  /** The value does not pass its kind's codec. */
  | 'invalid'
  /** The database was written by a newer version of the app, so it is read but never written. */
  | 'read-only'
  /** The kind is not in this store's table of kinds. */
  | 'unknown-kind';

export class StorageRefused extends Error {
  override readonly name = 'StorageRefused';
  readonly reason: RefusalReason;

  constructor(reason: RefusalReason, message: string) {
    super(message);
    this.reason = reason;
  }
}

/** Entries of one kind, and how many of that kind are held because this version cannot read them. */
export interface Listing<E> {
  readonly entries: readonly E[];
  /** Unknown is not empty (data rule 1): a listing with held entries is not the whole story. */
  readonly held: number;
}

/** The person's settings as stored: each one that is there and readable, and the keys that are held. */
export interface SettingsSnapshot {
  readonly entries: readonly SettingEntry[];
  readonly held: readonly SettingKey[];
}

/** Reading a person's data as it stood at one moment. */
export interface ReadTx {
  /** This device: what an entry's version vector names it by. */
  readonly device: DeviceId;
  /** The entry with this id, or `null` if there is none. A held entry refuses (`held`), rather than read as absent. */
  get<E extends Envelope>(kind: KindDeclaration<E>, id: string): Promise<E | null>;
  /** Every readable entry of a kind, or of a fact kind on one day. */
  list<E extends Envelope>(kind: KindDeclaration<E>, options?: { readonly day?: IsoDay }): Promise<Listing<E>>;
  setting<K extends SettingKey>(key: K): Promise<SettingEntry<K> | null>;
  settings(): Promise<SettingsSnapshot>;
}

/** What one write changed in one entry: as it was, and as it is now (`null` for none). */
export interface Change {
  readonly store: 'records' | 'facts' | 'settings';
  readonly kind: string;
  readonly id: string;
  readonly before: Envelope | null;
  readonly after: Envelope | null;
}

/**
 * Reading and writing. Writes are gathered, then encrypted and made together, in one transaction, when the
 * command finishes, so a command that fails part-way leaves nothing written. Every write checks that the
 * entry is still as the command saw it.
 */
export interface WriteTx extends ReadTx {
  /** The moment this command runs: every record it changes is stamped with it. */
  readonly now: IsoInstant;
  /** A new entry with a fresh id. For a fact, `content` says when it happened and its day. */
  create<E extends Envelope, C>(kind: KindDeclaration<E, C>, content: C): E;
  /** Replaces `seen` with new content; refused as `stale` if the stored entry is no longer `seen`. */
  replace<E extends Envelope, C>(kind: KindDeclaration<E, C>, seen: E, content: C): Promise<E>;
  /** Removes `seen`; refused as `stale` if it changed since. */
  remove<E extends Envelope>(kind: KindDeclaration<E>, seen: E): Promise<void>;
  /** Sets a setting; `seen` is the entry the decision was made on (`null` if there was none). */
  setSetting<K extends SettingKey>(key: K, value: SettingValues[K], seen: SettingEntry<K> | null): Promise<SettingEntry<K>>;
  /**
   * Reverses earlier changes, newest first: each entry must still be as that write left it, or the
   * whole undo is refused as `stale`, so undo never overwrites newer work.
   */
  revert(changes: readonly Change[]): Promise<void>;
}

/**
 * One way to change a person's data: it reads, decides and writes, whole or not at all.
 *
 * It may be run twice: if the data changed under it (another tab, in a browser without Web Locks), what it
 * read no longer holds, and it is run once more from the start. So it changes nothing outside its `tx`; what
 * it has to tell goes in its result.
 */
export interface Command<R> {
  /** A name for diagnostics. */
  readonly name: string;
  run(tx: WriteTx): Promise<R>;
}

export interface Written<R> {
  readonly result: R;
  /** What changed, in the order it was changed; empty if the command wrote nothing. */
  readonly changes: readonly Change[];
  /** This device's change counter after the write, or `null` if nothing was written. */
  readonly counter: number | null;
}

/** Everything in a person's database at one moment: what can be read, and what cannot. */
export interface Everything extends Entries {
  readonly held: readonly Held[];
  /** This device's change counter then. */
  readonly counter: number;
}

/** Counts per kind, for diagnostics; held entries are listed by where they are, never what they hold. */
export interface Census {
  readonly counts: Readonly<Record<string, number>>;
  readonly held: readonly Held[];
}

/** One person's database. */
export interface PersonStore {
  readonly profile: ProfileId;
  readonly device: DeviceId;
  /** `read-only` when the database was laid out by a newer version: it is read, never written. */
  readonly access: 'read-write' | 'read-only';
  /** Reads at one moment. If the data changed between two of its reads, `reader` is run once more from the start. */
  read<R>(reader: (tx: ReadTx) => Promise<R>): Promise<R>;
  /** Runs a command under the person's write lock; its writes are made in one strict-durability transaction. */
  write<R>(command: Command<R>): Promise<Written<R>>;
  everything(): Promise<Everything>;
  census(): Promise<Census>;
  /** This device's change counter in the database. */
  counter(): Promise<number>;
  /** Resolves if the database is closed by the browser or for another tab's upgrade: it has then to be opened again. */
  readonly lost: Promise<void>;
  close(): void;
}

/** The device's own database: its id, which people are on it, and the active profile. */
export interface DeviceState {
  readonly device: DeviceId;
  readonly profiles: readonly ProfileId[];
  readonly active: ProfileId | null;
  /** Whether the database was created by this start, so it held nothing before. */
  readonly fresh: boolean;
  /** Lines of the list this version cannot read. */
  readonly held: number;
  /** Whose databases were kept when others took their place, the latest first. */
  readonly kept: readonly KeptDatabase[];
}

/** Whether the browser keeps this site's data until the person clears it (`navigator.storage.persist()`). */
export type PersistenceState = 'granted' | 'refused' | 'unsupported' | 'not-asked';

export interface DeviceStore {
  readonly device: DeviceId;
  readonly access: 'read-write' | 'read-only';
  state(): Promise<DeviceState>;
  /** Puts back on the list someone whose database is there. */
  addProfile(profile: ProfileId): Promise<void>;
  /**
   * Makes `next` the one using this device, on the list if they were not, in place of `instead`, who go off it. Their
   * databases stay as they are and are remembered as kept, so the same way leads back. Refused (`stale`) if someone
   * else is there by now, from another tab. All in one transaction.
   */
  takeOver(next: ProfileId, instead: readonly ProfileId[]): Promise<void>;
  setActive(profile: ProfileId): Promise<void>;
  /** Asks the browser once to keep this site's data, and remembers its answer. It never fails: nothing of a person's hangs on it. */
  ensurePersistence(): Promise<PersistenceState>;
  close(): void;
}

/** What a new person's database is made with. */
export interface FirstEntries {
  readonly name: string;
  readonly settings: SettingValues;
  /** The one moment all of it is stamped with. */
  readonly at: IsoInstant;
}

/** What opening a database found. Only `open` and `read-only` carry a store. */
export type Opening<S> =
  | { readonly status: 'open'; readonly store: S }
  | { readonly status: 'read-only'; readonly store: S; readonly layout: number }
  /** The database is not there. For a person listed on the device, the browser removed it. */
  | { readonly status: 'missing' }
  /** It is there, but its key is gone or does not work, as when a phone was set up again from a backup: nothing in it can be read. */
  | { readonly status: 'no-key' }
  /** It is there, but something it must hold is missing or unreadable: start-up stops plainly. */
  | { readonly status: 'damaged'; readonly why: string }
  /** Laid out by an older version this one has no upgrade for, or marked by a newer one; left exactly as it is. */
  | { readonly status: 'old-layout'; readonly layout: number }
  /** Another tab holds an old connection open, or the browser did not answer in time. */
  | { readonly status: 'blocked' }
  /** IndexedDB itself cannot be used here (a private window, a blocked site, an error). */
  | { readonly status: 'unavailable'; readonly why: string };

/** One of the app's files, ready to be given to the phone. */
export interface SealedFile {
  readonly text: string;
  /** The digits that tell it from any other (`checkNumber`). */
  readonly check: string;
}

/** A saved copy that is whole, and waits for its code. */
export interface LockedCopy {
  /** What it holds, once `code` opens it; `null` if it does not. */
  open(code: CopyCode): Promise<FileReading<SavedPerson> | null>;
}

/** The files that leave the phone, and saved copies that come back (SECURITY §4). */
export interface FilesPort {
  newCode(): CopyCode;
  lockCopy(person: SavedPerson, code: CopyCode): Promise<SealedFile>;
  readCopy(text: string): Promise<FileReading<LockedCopy>>;
  /** Seals a study's file, for whoever holds one of these keys to open. */
  sealExport(content: StudyExport, keys: readonly string[]): Promise<SealedFile>;
}

/** Everything the app needs from storage, implemented by `data/` and handed over by the composition root. */
export interface StoragePort {
  openDevice(): Promise<Opening<DeviceStore>>;
  openPerson(profile: ProfileId, device: DeviceId): Promise<Opening<PersonStore>>;
  /** Creates a person's database whole, with their key, name and settings, in its one upgrade transaction; refuses one that exists. */
  createPerson(profile: ProfileId, device: DeviceId, first: FirstEntries): Promise<PersonStore>;
  /**
   * Makes a person's database from a saved copy, whole or not at all, under an id that is not in use here; then `adopt`
   * puts it to use. If that fails, the database is taken away again.
   */
  restorePerson(profile: ProfileId, device: DeviceId, saved: Entries, adopt: () => Promise<void>): Promise<void>;
  readonly files: FilesPort;
  readHealth(): LocalReading<StorageHealthMarker>;
  /** Keeps light or dark, if one was chosen, for the next page to open in. */
  keepStartupTheme(theme: Theme): void;
  /** Listens for other tabs' changes; returns a function that stops listening. */
  onNotice(listener: (notice: ChangeNotice) => void): () => void;
}
