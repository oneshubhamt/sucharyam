/**
 * Canonical identities: the names of every database, store and storage key the app uses.
 *
 * This file is the authority (BUILD §2). The design is in DATA §2. A name here never changes
 * once real data has been written under it; renaming means a format change. Only `source/data/` uses
 * these names, and a test fails on a storage name written anywhere else in the app (the registry,
 * DATA §2). The groups are separate exports so that code bundles only the names it uses.
 */

export interface DatabaseIdentity {
  /** The IndexedDB database name, or the prefix a profile scope is appended to. */
  readonly name: string;
  readonly perProfile: boolean;
  readonly stores: readonly string[];
}

/** Every IndexedDB store, by name. Code names a store only through this list. */
export const STORES = {
  profiles: 'profiles',
  device: 'device',
  records: 'records',
  facts: 'facts',
  settings: 'settings',
  meta: 'meta',
} as const satisfies Readonly<Record<string, string>>;

/** Every IndexedDB index, by name. */
export const INDEXES = {
  kind: 'kind',
  day: 'day',
  occurrence: 'occ',
} as const satisfies Readonly<Record<string, string>>;

// The names below are spelt out rather than taken from STORES and INDEXES, so that the bundler can
// leave any of them out of the early boot script; a test holds them equal to those lists.

export const DATABASES = {
  /** One per device: the profile list, the active profile, the device id. */
  device: { name: 'sucharyam', perProfile: false, stores: ['profiles', 'device'] },
  /** One per person: `sucharyam~<profile scope>`. */
  person: {
    name: 'sucharyam~',
    perProfile: true,
    stores: ['records', 'facts', 'settings', 'meta'],
  },
} as const satisfies Readonly<Record<string, DatabaseIdentity>>;

/**
 * How each store is laid out: the field that keys its entries, and its indexes (DATA §2). A person's
 * records and facts are indexed by keyed codes, not by the kind, day or occurrence they stand for
 * (`source/domain/sealed.ts`); a day's code is its own for each kind, so a kind on a day is one lookup.
 * Changing any of this is a new layout version in the format ledger.
 */
export const STORE_LAYOUTS = {
  profiles: { keyPath: 'id', indexes: {} },
  device: { keyPath: 'key', indexes: {} },
  records: { keyPath: 'id', indexes: { kind: 'kind' } },
  facts: { keyPath: 'id', indexes: { kind: 'kind', day: 'day', occ: 'occ' } },
  settings: { keyPath: 'id', indexes: {} },
  meta: { keyPath: 'key', indexes: {} },
} as const satisfies Readonly<
  Record<string, { readonly keyPath: string; readonly indexes: Readonly<Record<string, string>> }>
>;

/** The `BroadcastChannel` that tells the app's other tabs what changed (DATA §2). */
export const CHANNELS = {
  changes: 'sucharyam.changes',
} as const satisfies Readonly<Record<string, string>>;

/**
 * Web Lock names: writes to one database are serialised under its lock, so two tabs never interleave
 * half a write (DATA §2). A person's lock is the prefix followed by their profile id.
 */
export const LOCKS = {
  device: 'sucharyam',
  person: 'sucharyam~',
} as const satisfies Readonly<Record<string, string>>;

/**
 * Cache Storage: the service worker's copies of the app's own files, one cache per version (the prefix
 * followed by the version's fingerprint). Never data: the browser can fetch every byte again.
 */
export const CACHES = {
  app: 'sucharyam.app-',
} as const satisfies Readonly<Record<string, string>>;

/** The address, within the app, at which its service worker answers with the reminders for a phone's calendar. Nothing is kept there. */
export const CALENDAR_ADDRESS = 'reminders.ics';

export const LOCAL_STORAGE_KEYS = {
  /** `light` or `dark`, if the person chose one: a page can read nothing else before its first paint. */
  theme: 'sucharyam.theme',
  /** That data was saved here, and how many times: the engine's recovery marker (DATA §2). */
  storageHealth: 'sucharyam.storage-health',
} as const satisfies Readonly<Record<string, string>>;

/**
 * The spelling of a profile id: `prof_` and 32 hex digits of chance, which say nothing about the person
 * (SECURITY §3). It is also their storage scope: part of their database's name, which anyone who can look
 * at the browser's storage can read. So only this exact form is accepted anywhere.
 */
export const PROFILE_ID_PATTERN = /^prof_[0-9a-f]{32}$/u;

/**
 * The spelling of a device id, Study Director's: `inst_<type>_<browser>_<first use>_<random>`, where
 * the type and browser say what the device is (`iphone`, `safari`), so any device can name another
 * with nothing typed; the first use is in base 36 and the random part is eight hex digits. It keys
 * every version vector (DATA §2), so it never changes for an installation.
 */
export const DEVICE_ID_PATTERN = /^inst_[a-z]{1,10}_[a-z]{1,10}_[a-z0-9]{6,12}_[a-f0-9]{8}$/u;

export const CANONICAL_IDENTITIES = {
  databases: DATABASES,
  stores: STORES,
  indexes: INDEXES,
  layouts: STORE_LAYOUTS,
  channels: CHANNELS,
  locks: LOCKS,
  caches: CACHES,
  localStorage: LOCAL_STORAGE_KEYS,
  profileId: PROFILE_ID_PATTERN,
  deviceId: DEVICE_ID_PATTERN,
} as const;
