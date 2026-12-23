/**
 * The browser's storage, encryption, clock and chance, as the data layer uses them. Everything storage-related the
 * data layer touches comes through this object, so tests run the real data layer over an in-memory
 * IndexedDB (`fake-indexeddb`), a stand-in localStorage and a pinned clock (BUILD §3: run the real
 * thing, fake only the edges). The app's own code never sees it: only the composition root makes one.
 */

import type { DeviceSelfDescription } from '../domain/device-id.ts';
import { hex, type Bytes } from '../domain/sealed.ts';

/** The part of `localStorage` the app uses. Any call may throw (storage blocked, quota full). */
export interface LocalStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Runs work alone under a name: the part of `navigator.locks` the data layer uses. */
export interface Locks {
  request<T>(name: string, work: () => Promise<T>): Promise<T>;
}

/** The part of `navigator.storage` the data layer uses. */
export interface PersistenceManager {
  persisted(): Promise<boolean>;
  persist(): Promise<boolean>;
}

/** Timers, so a test can stand in for them. */
export interface Timers {
  setTimeout(callback: () => void, milliseconds: number): unknown;
  clearTimeout(handle: unknown): void;
}

export interface StorageEnvironment {
  readonly indexedDB: IDBFactory;
  /** `navigator.locks`, or `tabLocks` where the browser has none. */
  readonly locks: Locks;
  /** Opens a `BroadcastChannel`, or `null` where the browser has none. */
  readonly openChannel: ((name: string) => BroadcastChannel) | null;
  /** `localStorage`, or `null` where it cannot be reached at all. */
  readonly localStorage: LocalStore | null;
  readonly persistence: PersistenceManager | null;
  /** `crypto.subtle`: only `sealing.ts` uses it. */
  readonly subtle: SubtleCrypto;
  /** The moment now. */
  readonly now: () => Temporal.Instant;
  /** A fresh entry id (`crypto.randomUUID()`). */
  readonly randomUUID: () => string;
  readonly randomBytes: (count: number) => Bytes;
  /** `bytes` random bytes as lowercase hex. */
  readonly randomHex: (bytes: number) => string;
  /** What the browser says about itself, for the device id. */
  readonly self: DeviceSelfDescription;
  readonly timers: Timers;
}

function randomBytes(count: number): Bytes {
  return crypto.getRandomValues(new Uint8Array(count));
}

/**
 * Locks for a browser without Web Locks: each tab takes its own writes in turn. Two such tabs can still write at
 * once; the change counter then shows it, and the later write starts again (`person-store.ts`).
 */
export function tabLocks(): Locks {
  const last = new Map<string, Promise<unknown>>();
  return {
    request: async (name, work) => {
      const next = async (): ReturnType<typeof work> => work();
      const turn = (last.get(name) ?? Promise.resolve()).then(next, next);
      last.set(name, turn);
      return turn;
    },
  };
}

/** `localStorage` itself can throw when it is reached (storage blocked), so it is reached on each call. */
const BROWSER_LOCAL_STORE: LocalStore = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => {
    localStorage.setItem(key, value);
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
  },
};

/** `navigator.userAgentData.platform` where the browser has it (Chromium), else `navigator.platform`. */
function platformOf(navigatorLike: Navigator): string {
  const data: unknown = Reflect.get(navigatorLike, 'userAgentData');
  if (typeof data === 'object' && data !== null) {
    const platform: unknown = Reflect.get(data, 'platform');
    if (typeof platform === 'string') return platform;
  }
  return navigatorLike.platform;
}

/** The real browser's storage, encryption, clock and chance. Called once, by the composition root. */
export function browserEnvironment(): StorageEnvironment {
  return {
    indexedDB,
    locks: Reflect.has(navigator, 'locks') ? { request: async (name, work) => navigator.locks.request(name, work) } : tabLocks(),
    openChannel: typeof BroadcastChannel === 'function' ? (name) => new BroadcastChannel(name) : null,
    localStorage: BROWSER_LOCAL_STORE,
    persistence: Reflect.has(navigator, 'storage') ? navigator.storage : null,
    subtle: crypto.subtle,
    now: () => Temporal.Now.instant(),
    randomUUID: () => crypto.randomUUID(),
    randomBytes,
    randomHex: (bytes) => hex(randomBytes(bytes)),
    self: {
      userAgent: navigator.userAgent,
      platform: platformOf(navigator),
      maxTouchPoints: navigator.maxTouchPoints,
    },
    timers: {
      setTimeout: (callback, milliseconds) => globalThis.setTimeout(callback, milliseconds),
      clearTimeout: (handle) => {
        if (typeof handle === 'number') globalThis.clearTimeout(handle);
      },
    },
  };
}
