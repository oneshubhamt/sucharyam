/**
 * One person's database, `sucharyam~<profile id>`, and the one write path (DATA §2, SECURITY §3).
 *
 * What is stored is encrypted, and Web Crypto cannot be waited for inside a transaction that writes. So a command,
 * under the person's Web Lock:
 *
 * 1. learns the change counter, and that the database's key is still the one held here;
 * 2. runs. Each of its reads is a transaction of its own that must find the counter and the key as they were, and
 *    decrypts after that; its writes are gathered, checked by their kinds' codecs and against the entry as the
 *    command saw it;
 * 3. when it finishes, has everything it wrote encrypted;
 * 4. has it all written in one transaction (`commit.ts`), with the observers' writes and the raised counter, if
 *    the counter and the key are still as they were.
 *
 * If the database moved on meanwhile, the command runs once more from the start, then is refused. So:
 *
 * - a command that throws, or a codec that refuses, leaves nothing written;
 * - an entry that changed since it was read is not overwritten (data rule 2), with Web Locks or without;
 * - an entry this version cannot read, or that does not open, is never written (data rule 4).
 *
 * Only after the transaction commits are the storage-health marker written and the other tabs told.
 */

import { INDEXES, LOCKS, STORES } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER, type FormatEntry } from '../../contracts/format-ledger.ts';
import { PERSON_STORES, type PersonStoreName } from '../domain/change-notice.ts';
import { isPlainObject } from '../domain/codec.ts';
import type { DeviceId } from '../domain/device-id.ts';
import { sameRev, stampRev, type Envelope, type Rev } from '../domain/envelope.ts';
import { heldAs, isNewer, readKind, type AnyKind, type Held, type KindDeclaration, type Reading } from '../domain/kinds.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import { codeText, hex } from '../domain/sealed.ts';
import {
  isSettingEntry,
  isSettingKey,
  readSetting,
  settingCodec,
  settingEntryCodec,
  SETTING_FORMAT,
  SETTING_KEYS,
  type SettingEntry,
  type SettingKey,
  type SettingValues,
} from '../domain/settings.ts';
import {
  StorageRefused,
  type Census,
  type Change,
  type Command,
  type Everything,
  type Listing,
  type PersonStore,
  type ReadTx,
  type SettingsSnapshot,
  type Written,
  type WriteTx,
} from '../domain/store.ts';
import { instantText, type IsoDay, type IsoInstant } from '../domain/time.ts';
import { commit, counterIn, type SealedChange, type WriteObserver } from './commit.ts';
import type { StorageEnvironment } from './environment.ts';
import { readAll, readOne } from './idb.ts';
import type { Notices } from './notices.ts';
import type { Sealer } from './sealing.ts';
import { noteGoodWrite } from './storage-health.ts';

/** How the entries of one kind are read: where they are kept, the formats they may be in, and the codec that judges them once open. */
interface Reads<E extends Envelope = Envelope> {
  readonly store: PersonStoreName;
  readonly kind: string;
  readonly format: FormatEntry;
  readonly judge: (plain: unknown) => Reading<E>;
}

function ofKind<E extends Envelope>(kind: KindDeclaration<E>): Reads<E> {
  return { store: kind.store, kind: kind.kind, format: kind.format, judge: (plain) => readKind(kind, plain) };
}

function ofSetting<K extends SettingKey>(key: K): Reads<SettingEntry<K>> {
  return { store: STORES.settings, kind: 'setting', format: SETTING_FORMAT, judge: (plain) => readSetting(key, plain) };
}

/** A write waiting to be made: the entry as stored before the command, and as it will be. */
interface Pending {
  readonly store: PersonStoreName;
  readonly kind: string;
  readonly id: string;
  /** As stored when the command began (`null`: there was none). */
  readonly before: Envelope | null;
  after: Envelope | null;
}

function pendingKey(store: PersonStoreName, id: string): string {
  return `${store}\u0000${id}`;
}

const HELD_WHY: Readonly<Record<Held['why'], string>> = {
  'newer-format': 'is in a newer format',
  'unknown-kind': 'is of a kind this version does not know',
  unreadable: 'cannot be read',
};

function refusedAsHeld(held: Held): StorageRefused {
  const what = [held.kind ?? 'entry', held.id].filter((part) => part !== null).join(' ');
  return new StorageRefused('held', `The ${what} ${HELD_WHY[held.why]}, so it is held, not changed.`);
}

/** The data changed, or its key did, between one read and the next, or between them and the write. */
function movedOn(): StorageRefused {
  return new StorageRefused('stale', "This person's data changed while it was being read.");
}

function sameVersion(current: Envelope, seen: Envelope): boolean {
  return current.kind === seen.kind && current.v === seen.v && sameRev(current.rev, seen.rev);
}

/** The writes one command gathers. */
class Batch {
  readonly pending = new Map<string, Pending>();
  /** The counter this batch will commit as; every entry it writes carries it in its version vector. */
  readonly counter: number;
  readonly now: IsoInstant;

  constructor(counter: number, now: IsoInstant) {
    this.counter = counter;
    this.now = now;
  }

  record(store: PersonStoreName, kind: string, id: string, before: Envelope | null, after: Envelope | null): void {
    const key = pendingKey(store, id);
    const waiting = this.pending.get(key);
    if (waiting === undefined) this.pending.set(key, { store, kind, id, before, after });
    else waiting.after = after;
  }

  /** The changes, in order, leaving out any entry that was both made and removed. */
  changes(): Change[] {
    return [...this.pending.values()]
      .filter(({ before, after }) => before !== null || after !== null)
      .map(({ store, kind, id, before, after }) => ({ store, kind, id, before, after }));
  }
}

/** Reading at one moment, seeing a command's own gathered writes. */
class Reader implements ReadTx {
  /** Whether a read found that the data had changed since the first. What was read then holds no more, whatever was made of it. */
  moved = false;
  readonly device: DeviceId;
  protected readonly owner: IdbPersonStore;
  private readonly pending: ReadonlyMap<string, Pending>;
  /** The change counter every read must find; `null` until the first has found one. */
  private counter: number | null;

  constructor(owner: IdbPersonStore, counter: number | null, pending: ReadonlyMap<string, Pending>) {
    this.owner = owner;
    this.device = owner.device;
    this.counter = counter;
    this.pending = pending;
  }

  async get<E extends Envelope>(kind: KindDeclaration<E>, id: string): Promise<E | null> {
    this.owner.assertKind(kind);
    return this.one(ofKind(kind), id);
  }

  async list<E extends Envelope>(kind: KindDeclaration<E>, options?: { readonly day?: IsoDay }): Promise<Listing<E>> {
    this.owner.assertKind(kind);
    const day = kind.store === STORES.facts ? options?.day : undefined;
    const [index, text] = day === undefined ? [INDEXES.kind, codeText('kind', kind.kind)] : [INDEXES.day, codeText('day', kind.kind, day)];
    const code = await this.owner.sealer.code(text);
    const raws = await this.fetch(kind.store, async (store) => readAll(store.index(index), code));
    const reads = ofKind(kind);
    const readings = await Promise.all(raws.map(async (raw) => [raw, await this.owner.open(reads, raw)] as const));
    const entries: E[] = [];
    let held = 0;
    for (const [raw, reading] of readings) {
      const id: unknown = isPlainObject(raw) ? raw['id'] : undefined;
      if (typeof id === 'string' && this.pending.has(pendingKey(kind.store, id))) continue;
      if (reading.status === 'read') entries.push(reading.entry);
      else held += 1;
    }
    for (const waiting of this.pending.values()) {
      if (waiting.store !== kind.store || waiting.after === null || waiting.after.kind !== kind.kind) continue;
      const reading = reads.judge(waiting.after);
      if (reading.status !== 'read') continue;
      if (day !== undefined && Reflect.get(reading.entry, 'day') !== day) continue;
      entries.push(reading.entry);
    }
    return { entries, held };
  }

  async setting<K extends SettingKey>(key: K): Promise<SettingEntry<K> | null> {
    return this.one(ofSetting(key), key);
  }

  async settings(): Promise<SettingsSnapshot> {
    const raws = await this.fetch(STORES.settings, async (store) => readAll(store));
    const stored = new Map(raws.filter(isPlainObject).map((raw) => [raw['id'], raw]));
    const readings = await Promise.all(
      SETTING_KEYS.map(async (key) => [key, await this.see<SettingEntry>(ofSetting(key), key, async () => Promise.resolve(stored.get(key)))] as const),
    );
    const entries: SettingEntry[] = [];
    const held: SettingKey[] = [];
    for (const [key, reading] of readings) {
      if (reading?.status === 'read') entries.push(reading.entry);
      else if (reading?.status === 'held') held.push(key);
    }
    return { entries, held };
  }

  /** The entry with this id, or `null`; a held one refuses. */
  protected async one<E extends Envelope>(reads: Reads<E>, id: string): Promise<E | null> {
    const reading = await this.see(reads, id, async () => this.fetch(reads.store, async (store) => readOne(store, id)));
    if (reading?.status === 'held') throw refusedAsHeld(reading.held);
    return reading?.entry ?? null;
  }

  /** An entry as the command now sees it: its own pending write, or the stored one; `null` if there is none. */
  private async see<E extends Envelope>(reads: Reads<E>, id: string, stored: () => Promise<unknown>): Promise<Reading<E> | null> {
    const waiting = this.pending.get(pendingKey(reads.store, id));
    if (waiting !== undefined) return waiting.after === null ? null : reads.judge(waiting.after);
    const raw = await stored();
    return raw === undefined ? null : this.owner.open(reads, raw);
  }

  /** Asks a store for something, in one transaction that also says whether the database stands where the first read found it. */
  private async fetch<T>(name: PersonStoreName, ask: (store: IDBObjectStore) => Promise<T>): Promise<T> {
    const [counter, found] = await this.owner.look([name, STORES.meta], async (transaction) =>
      Promise.all([counterIn(transaction, this.owner.sealer.id), ask(transaction.objectStore(name))]),
    );
    this.counter ??= counter;
    if (counter === null || counter !== this.counter) {
      this.moved = true;
      throw movedOn();
    }
    return found;
  }
}

/** Runs `work` on `tx`; `null` if the data changed under it, whether it said so, failed or kept it to itself. */
async function unlessMoved<T extends Reader, R>(tx: T, work: (tx: T) => Promise<R>): Promise<{ readonly result: R } | null> {
  try {
    const result = await work(tx);
    return tx.moved ? null : { result };
  } catch (error) {
    if (tx.moved) return null;
    throw error;
  }
}

/** Reading and writing, for one command. */
class Writer extends Reader implements WriteTx {
  readonly now: IsoInstant;
  private readonly batch: Batch;

  constructor(owner: IdbPersonStore, batch: Batch) {
    super(owner, batch.counter - 1, batch.pending);
    this.batch = batch;
    this.now = batch.now;
  }

  create<E extends Envelope, C>(kind: KindDeclaration<E, C>, content: C): E {
    this.owner.assertKind(kind);
    const checked = kind.content.decode(content, kind.kind);
    if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
    const own: unknown = checked.value;
    if (!isPlainObject(own)) throw new StorageRefused('invalid', `${kind.kind} is not an object`);
    const entry = this.stamp(kind, own, this.owner.newId(), null);
    this.batch.record(kind.store, kind.kind, entry.id, null, entry);
    return entry;
  }

  async replace<E extends Envelope, C>(kind: KindDeclaration<E, C>, seen: E, content: C): Promise<E> {
    this.owner.assertKind(kind);
    const current = await this.expect(kind, seen);
    const checked = kind.content.decode(content, kind.kind);
    if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
    const own: unknown = checked.value;
    if (!isPlainObject(own)) throw new StorageRefused('invalid', `${kind.kind} is not an object`);
    const entry = this.stamp(kind, own, current.id, current.rev);
    this.record(kind.store, kind.kind, current, entry);
    return entry;
  }

  async remove<E extends Envelope>(kind: KindDeclaration<E>, seen: E): Promise<void> {
    this.owner.assertKind(kind);
    const current = await this.expect(kind, seen);
    this.record(kind.store, kind.kind, current, null);
  }

  async setSetting<K extends SettingKey>(key: K, value: SettingValues[K], seen: SettingEntry<K> | null): Promise<SettingEntry<K>> {
    const checked = settingCodec(key).decode(value, `setting.${key}`);
    if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
    const current = await this.setting(key);
    if (seen === null ? current !== null : current === null || !sameVersion(current, seen)) {
      throw new StorageRefused('stale', `The setting ${key} changed since it was read.`);
    }
    if (current !== null && Object.is(current.value, checked.value)) return current;
    const entry = this.checkedSetting(key, {
      id: key,
      kind: 'setting',
      v: SETTING_FORMAT.current,
      at: this.now,
      rev: stampRev(current?.rev ?? null, this.owner.device, this.batch.counter),
      value: checked.value,
    });
    this.record('settings', 'setting', current, entry);
    return entry;
  }

  async revert(changes: readonly Change[]): Promise<void> {
    const reverted = new Set(changes.map((change) => change.id));
    for (let at = changes.length - 1; at >= 0; at -= 1) {
      const change = changes[at];
      if (change === undefined) continue;
      const reads = this.owner.readsOf(change.store, change.kind, change.id);
      if (reads === null) throw new StorageRefused('unknown-kind', `${change.kind} is not in this store's table of kinds.`);
      const current = await this.one(reads, change.id);
      if (change.after === null ? current !== null : current === null || !sameVersion(current, change.after)) {
        throw new StorageRefused('stale', `The ${change.kind} ${change.id} changed since, so it was not undone.`);
      }
      if (change.before === null) {
        this.record(change.store, change.kind, current, null);
        continue;
      }
      const kind = current === null ? this.owner.declared(change.store, change.kind) : undefined;
      if (kind !== undefined && kind.onePer !== null) {
        const { before } = change;
        const same = (entry: Envelope): boolean => kind.onePer?.every((field) => Reflect.get(entry, field) === Reflect.get(before, field)) ?? false;
        const { entries, held } = await this.list(kind);
        if (held > 0 || entries.some((entry) => !reverted.has(entry.id) && same(entry))) {
          throw new StorageRefused('stale', `There is another ${change.kind} since, so the one removed was not brought back.`);
        }
      }
      const restored = this.restamp(reads, change.before, current?.rev ?? change.before.rev);
      this.record(change.store, change.kind, current, restored);
    }
  }

  /** The entry `seen` stands for, as stored now; refused if it is gone, held or changed. */
  private async expect<E extends Envelope>(kind: KindDeclaration<E>, seen: E): Promise<E> {
    const current = await this.get(kind, seen.id);
    if (current === null || !sameVersion(current, seen)) {
      throw new StorageRefused('stale', `The ${kind.kind} ${seen.id} changed since it was read.`);
    }
    return current;
  }

  /** Gathers a write; `current` is the entry as the command now sees it (on first touch, as stored). */
  private record(store: PersonStoreName, kind: string, current: Envelope | null, after: Envelope | null): void {
    const id = current?.id ?? after?.id;
    if (id === undefined) return;
    this.batch.record(store, kind, id, current, after);
  }

  /** A whole entry from content: the envelope stamped with this batch's counter and, for a record, now. */
  private stamp<E extends Envelope>(kind: KindDeclaration<E>, own: Readonly<Record<string, unknown>>, id: string, rev: Rev | null): E {
    const envelope = {
      id,
      kind: kind.kind,
      v: kind.format.current,
      rev: stampRev(rev, this.owner.device, this.batch.counter),
    };
    const raw = kind.store === 'records' ? { ...own, ...envelope, at: this.now } : { ...own, ...envelope };
    const checked = kind.entry.decode(raw, kind.kind);
    if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
    return checked.value;
  }

  /** An earlier entry brought back, stamped as changed now by this device. */
  private restamp(reads: Reads, before: Envelope, rev: Rev): Envelope {
    const raw: Record<string, unknown> = { ...before, rev: stampRev(rev, this.owner.device, this.batch.counter) };
    if (reads.store !== 'facts') raw['at'] = this.now;
    const reading = reads.judge(raw);
    if (reading.status === 'held') throw refusedAsHeld(reading.held);
    return reading.entry;
  }

  private checkedSetting<K extends SettingKey>(key: K, raw: unknown): SettingEntry<K> {
    const checked = settingEntryCodec(key).decode(raw, `setting.${key}`);
    if (!checked.ok) throw new StorageRefused('invalid', `${checked.problem.path} ${checked.problem.says}`);
    return checked.value;
  }
}

export class IdbPersonStore implements PersonStore {
  readonly profile: ProfileId;
  readonly device: DeviceId;
  readonly access: 'read-write' | 'read-only';
  readonly lost: Promise<void>;
  readonly sealer: Sealer;
  private readonly database: IDBDatabase;
  private readonly environment: StorageEnvironment;
  private readonly notices: Notices;
  private readonly kinds: readonly AnyKind[];
  private readonly observers: WriteObserver[] = [];
  private closed = false;

  constructor(options: {
    readonly database: IDBDatabase;
    readonly profile: ProfileId;
    readonly device: DeviceId;
    readonly access: 'read-write' | 'read-only';
    readonly sealer: Sealer;
    readonly environment: StorageEnvironment;
    readonly notices: Notices;
    readonly kinds: readonly AnyKind[];
  }) {
    this.database = options.database;
    this.profile = options.profile;
    this.device = options.device;
    this.access = options.access;
    this.sealer = options.sealer;
    this.environment = options.environment;
    this.notices = options.notices;
    this.kinds = options.kinds;
    this.lost = new Promise((resolve) => {
      // `versionchange`: another tab is upgrading the database, so let it. `close`: the browser ended the connection.
      for (const ending of ['versionchange', 'close']) {
        this.database.addEventListener(ending, () => {
          this.close();
          resolve();
        });
      }
    });
  }

  newId(): string {
    return this.environment.randomUUID();
  }

  /** Adds something that joins every write's transaction (the sync engine's hook). */
  observe(observer: WriteObserver): () => void {
    this.observers.push(observer);
    return () => {
      const at = this.observers.indexOf(observer);
      if (at !== -1) this.observers.splice(at, 1);
    };
  }

  assertKind(kind: AnyKind): void {
    if (!this.kinds.includes(kind)) throw new StorageRefused('unknown-kind', `${kind.kind} is not in this store's table of kinds.`);
  }

  /** How the entries of the kind named `kind` in a store are read, or `null` if this version does not know it. */
  readsOf(store: PersonStoreName, kind: string, id: string): Reads | null {
    if (store === STORES.settings) return isSettingKey(id) ? ofSetting(id) : null;
    const declaration = this.declared(store, kind);
    return declaration === undefined ? null : ofKind(declaration);
  }

  declared(store: PersonStoreName, kind: string): AnyKind | undefined {
    return this.kinds.find((candidate) => candidate.kind === kind && candidate.store === store);
  }

  /** Reads a stored entry: a newer format is held unopened, and one that does not open is held as unreadable. */
  async open<E extends Envelope>({ store, kind, format, judge }: Reads<E>, raw: unknown): Promise<Reading<E>> {
    if (isNewer(format, raw)) return { status: 'held', held: { ...heldAs(raw, 'newer-format', null), kind } };
    const plain = await this.sealer.openEntry(store, raw);
    if (plain === null) return { status: 'held', held: { ...heldAs(raw, 'unreadable', { path: kind, says: 'does not open' }), kind } };
    return judge(plain);
  }

  /** Holds an entry of a kind this version does not have: a newer version's if it opens, and otherwise a damaged one. */
  private async openUnknown(store: PersonStoreName, raw: unknown): Promise<Extract<Reading<Envelope>, { readonly status: 'held' }>> {
    const opens = (await this.sealer.openEntry(store, raw)) !== null;
    return { status: 'held', held: { ...heldAs(raw, opens ? 'unknown-kind' : 'unreadable', null), kind: null } };
  }

  /** Asks for something in one read transaction. All of it must be asked for at once: nothing else is waited for in between. */
  async look<T>(stores: readonly string[], ask: (transaction: IDBTransaction) => Promise<T>): Promise<T> {
    this.assertOpen();
    return ask(this.database.transaction([...stores], 'readonly'));
  }

  async read<R>(reader: (tx: ReadTx) => Promise<R>): Promise<R> {
    const attempt = async (): Promise<{ readonly result: R } | null> => unlessMoved(new Reader(this, null, new Map()), reader);
    // Behind the lock, no other tab's write comes in between.
    const read = (await attempt()) ?? (await this.locked(attempt));
    if (read === null) throw movedOn();
    return read.result;
  }

  async write<R>(command: Command<R>): Promise<Written<R>> {
    if (this.access === 'read-only') {
      throw new StorageRefused('read-only', "This person's database was written by a newer version of the app.");
    }
    this.assertOpen();
    return this.locked(async () => {
      const written = (await this.attempt(command)) ?? (await this.attempt(command));
      if (written === null) throw movedOn();
      return written;
    });
  }

  async everything(): Promise<Everything> {
    const [counter, raws] = await this.look([...PERSON_STORES, STORES.meta], async (transaction) =>
      Promise.all([
        counterIn(transaction, this.sealer.id),
        Promise.all(PERSON_STORES.map(async (store) => (await readAll(transaction.objectStore(store))).map((raw) => ({ store, raw })))),
      ]),
    );
    if (counter === null) throw movedOn();
    const names = new Map(await Promise.all(this.kinds.map(async ({ kind }) => [hex(await this.sealer.code(codeText('kind', kind))), kind] as const)));
    const readings = await Promise.all(
      raws.flat().map(async ({ store, raw }) => {
        const { id, kind: code }: Readonly<Record<string, unknown>> = isPlainObject(raw) ? raw : {};
        const kind = code instanceof Uint8Array ? names.get(hex(code)) : undefined;
        const reads = this.readsOf(store, kind ?? '', String(id));
        return { store, reading: reads === null ? await this.openUnknown(store, raw) : await this.open(reads, raw) };
      }),
    );
    const [records, facts, settings, held]: [Envelope[], Envelope[], SettingEntry[], Held[]] = [[], [], [], []];
    for (const { store, reading } of readings) {
      if (reading.status === 'held') held.push(reading.held);
      else if (isSettingEntry(reading.entry)) settings.push(reading.entry);
      else (store === STORES.facts ? facts : records).push(reading.entry);
    }
    return { records, facts, settings, held, counter };
  }

  async census(): Promise<Census> {
    const { records, facts, settings, held } = await this.everything();
    const counts: Record<string, number> = {};
    for (const { kind } of [...records, ...facts, ...settings]) counts[kind] = (counts[kind] ?? 0) + 1;
    return { counts, held };
  }

  async counter(): Promise<number> {
    const counter = await this.standing();
    if (counter === null) throw movedOn();
    return counter;
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.database.close();
  }

  private assertOpen(): void {
    if (this.closed) throw new Error("This person's database was closed, by the browser or because another tab is upgrading it. Reload the page.");
  }

  private async locked<T>(work: () => Promise<T>): Promise<T> {
    const name = `${LOCKS.person}${this.profile}`;
    return this.environment.locks.request(name, work);
  }

  /** The change counter now, or `null` if the database's key is no longer the one held here. */
  private async standing(): Promise<number | null> {
    return this.look([STORES.meta], async (transaction) => counterIn(transaction, this.sealer.id));
  }

  /** Runs a command once; `null`, with nothing written, if the data changed under it. */
  private async attempt<R>(command: Command<R>): Promise<Written<R> | null> {
    const from = await this.standing();
    if (from === null) return null;
    const batch = new Batch(from + 1, instantText(this.environment.now()));
    const run = await unlessMoved(new Writer(this, batch), async (tx) => command.run(tx));
    if (run === null) return null;
    const changes = batch.changes();
    if (changes.length === 0) return { result: run.result, changes, counter: null };
    const writes = await Promise.all(changes.map(async (change) => this.seal(change)));
    const marker = { key: 'counter', v: FORMAT_LEDGER.markers.counter.current, device: this.device, value: batch.counter } as const;
    if (!(await commit(this.database, this.sealer.id, writes, marker, this.observers))) return null;
    // Still under the lock, so no other tab's write comes between this commit and its marker and notice.
    this.afterCommit(batch.counter, changes);
    return { result: run.result, changes, counter: batch.counter };
  }

  private async seal({ store, kind, id, before, after }: Change): Promise<SealedChange> {
    const longest = this.declared(store, kind)?.longest ?? {};
    const sealed = after === null ? null : await this.sealer.sealEntry(store, after, longest);
    return { changed: { store, kind, id }, isNew: before === null, sealed };
  }

  private afterCommit(counter: number, changes: readonly Change[]): void {
    noteGoodWrite(this.environment, this.device, this.profile, counter);
    const stores = [...new Set(changes.map((change) => change.store))].sort();
    this.notices.post({ v: FORMAT_LEDGER.changeNotice.current, database: 'person', profile: this.profile, counter, stores });
  }
}
