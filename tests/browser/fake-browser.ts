/**
 * A fake browser for the data layer's tests (BUILD §3: run the real thing, fake only the edges). Each
 * `FakeBrowser` has its own in-memory IndexedDB (`fake-indexeddb`, which follows the browser's rules),
 * its own localStorage stand-in, a pinned clock and seeded ids. Its tabs share all of that, as a real
 * browser's do, and talk over Node's own `BroadcastChannel` and Web Locks, under names that only this
 * browser's tabs use. Its encryption is real: Node's own Web Crypto, with real chance.
 */

import { IDBFactory } from 'fake-indexeddb';
import { tabLocks, type LocalStore, type PersistenceManager, type StorageEnvironment, type Timers } from '../../source/data/environment.ts';
import type { DeviceSelfDescription } from '../../source/domain/device-id.ts';

/** localStorage, in memory; it can be made to refuse reads or writes, as a blocked or full one does. */
export class MemoryLocalStore implements LocalStore {
  readonly values = new Map<string, string>();
  blocked = false;
  full = false;

  getItem(key: string): string | null {
    if (this.blocked) throw new DOMException('Storage is blocked.', 'SecurityError');
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.blocked) throw new DOMException('Storage is blocked.', 'SecurityError');
    if (this.full) throw new DOMException('Storage is full.', 'QuotaExceededError');
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    if (this.blocked) throw new DOMException('Storage is blocked.', 'SecurityError');
    this.values.delete(key);
  }
}

/** A clock that moves only when told. */
export class Clock {
  now: Temporal.Instant;

  constructor(start = '2026-12-07T05:30:00.000Z') {
    this.now = Temporal.Instant.from(start);
  }

  advance(duration: Temporal.DurationLike): void {
    this.now = this.now.add(duration);
  }
}

/** What the browser answers to `navigator.storage.persist()`, and how often it was asked. */
export class FakePersistence implements PersistenceManager {
  granted: boolean;
  alreadyPersisted = false;
  asked = 0;

  constructor(granted: boolean) {
    this.granted = granted;
  }

  persisted(): Promise<boolean> {
    return Promise.resolve(this.alreadyPersisted);
  }

  persist(): Promise<boolean> {
    this.asked += 1;
    return Promise.resolve(this.granted);
  }
}

export const IPHONE: DeviceSelfDescription = {
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  platform: 'iPhone',
  maxTouchPoints: 5,
};

let browsers = 0;

/**
 * Timers that never keep the process alive; or, for a time-out test, that run out the moment they are
 * set, so whatever they guard always loses the race.
 */
function fakeTimers(immediate: boolean): Timers {
  const handles = new Map<number, NodeJS.Timeout>();
  let next = 0;
  return {
    setTimeout: (callback, milliseconds) => {
      next += 1;
      const id = next;
      if (immediate) {
        callback();
        return id;
      }
      const timeout = setTimeout(() => {
        handles.delete(id);
        callback();
      }, milliseconds);
      timeout.unref();
      handles.set(id, timeout);
      return id;
    },
    clearTimeout: (handle) => {
      if (typeof handle !== 'number') return;
      clearTimeout(handles.get(handle));
      handles.delete(handle);
    },
  };
}

export interface FakeBrowserOptions {
  readonly self?: DeviceSelfDescription;
  readonly persistence?: FakePersistence | null;
  /** Time-outs run out the moment they are set, so a test of a slow database does not wait. */
  readonly immediateTimeouts?: boolean;
  /** A browser without Web Locks: nothing keeps two of its tabs from writing at once. */
  readonly withoutWebLocks?: boolean;
}

/** One browser: its storage, clock and ids. `tab()` gives an environment for one of its tabs. */
export class FakeBrowser {
  readonly indexedDB = new IDBFactory();
  readonly localStorage = new MemoryLocalStore();
  readonly clock = new Clock();
  readonly persistence: FakePersistence | null;
  private readonly prefix: string;
  private readonly self: DeviceSelfDescription;
  private readonly timers: Timers;
  private readonly webLocks: boolean;
  private readonly channels: BroadcastChannel[] = [];
  private ids: number;

  constructor(options: FakeBrowserOptions = {}) {
    browsers += 1;
    this.prefix = `browser-${String(browsers)}:`;
    // Two browsers never make the same id, as two real ones do not.
    this.ids = browsers * 0x1000;
    this.self = options.self ?? IPHONE;
    this.persistence = options.persistence === undefined ? new FakePersistence(true) : options.persistence;
    this.timers = fakeTimers(options.immediateTimeouts === true);
    this.webLocks = options.withoutWebLocks !== true;
  }

  /** The environment one tab of this browser sees. */
  tab(): StorageEnvironment {
    return {
      indexedDB: this.indexedDB,
      locks: this.webLocks ? { request: async (name, work) => navigator.locks.request(name, work) } : tabLocks(),
      openChannel: (name) => {
        const channel = new BroadcastChannel(`${this.prefix}${name}`);
        // Node keeps its process alive while a channel is open; a test's channels must not.
        const unref: unknown = Reflect.get(channel, 'unref');
        if (typeof unref === 'function') Reflect.apply(unref, channel, []);
        this.channels.push(channel);
        return channel;
      },
      localStorage: this.localStorage,
      persistence: this.persistence,
      subtle: crypto.subtle,
      now: () => this.clock.now,
      randomUUID: () => this.nextUuid(),
      randomBytes: (count) => crypto.getRandomValues(new Uint8Array(count)),
      randomHex: (bytes) => this.nextHex(bytes),
      self: this.self,
      timers: this.timers,
    };
  }

  /** Closes every channel its tabs opened. */
  close(): void {
    for (const channel of this.channels) channel.close();
  }

  private nextUuid(): string {
    this.ids += 1;
    return `00000000-0000-4000-8000-${this.ids.toString(16).padStart(12, '0')}`;
  }

  private nextHex(bytes: number): string {
    this.ids += 1;
    return this.ids.toString(16).padStart(bytes * 2, '0').slice(-bytes * 2);
  }
}

/** Lets callbacks queued by fake-indexeddb and the channels run. */
export function settle(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 5);
  });
}
