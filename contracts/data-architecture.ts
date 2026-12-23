/**
 * Data architecture: the class of every family of data the app keeps.
 *
 * This file is the authority (BUILD §2); the reasoning is in DATA §1–2. Every IndexedDB store and
 * every localStorage key in `canonical-identities` belongs to exactly one family here, and every
 * stored family names where it lives. A test holds both directions.
 */

import type { CANONICAL_IDENTITIES } from './canonical-identities.ts';

/**
 * - `canonical`: the truth. A person's own records, facts and settings, and the device's profile list.
 * - `derived`: worked out from canonical data and the library; never stored (rule 5).
 * - `operational`: bookkeeping the app needs to run safely, such as formats and counters; not anyone's content.
 * - `device-only`: belongs to this device and is disposable; never the truth and never sent anywhere.
 */
export type DataClass = 'canonical' | 'derived' | 'operational' | 'device-only';

type Databases = typeof CANONICAL_IDENTITIES.databases;
type DatabaseId = keyof Databases;

/** Where a family lives: an IndexedDB store, a localStorage key, or nowhere (derived). */
export type Home =
  | {
      readonly [D in DatabaseId]: {
        readonly in: 'indexeddb';
        readonly database: D;
        readonly store: Databases[D]['stores'][number];
      };
    }[DatabaseId]
  | { readonly in: 'localStorage'; readonly key: keyof typeof CANONICAL_IDENTITIES.localStorage }
  | { readonly in: 'nowhere' };

export interface DataFamily {
  readonly class: DataClass;
  readonly home: Home;
  readonly holds: string;
}

export const DATA_ARCHITECTURE = {
  profiles: {
    class: 'canonical',
    home: { in: 'indexeddb', database: 'device', store: 'profiles' },
    holds: 'Which people are on this device, by their random ids; their names are in their own databases',
  },
  device: {
    class: 'device-only',
    home: { in: 'indexeddb', database: 'device', store: 'device' },
    holds: 'The active profile and the device id',
  },
  records: {
    class: 'canonical',
    home: { in: 'indexeddb', database: 'person', store: 'records' },
    holds: "Records, encrypted: the person's name, slots, plan items, own foods and exercises, targets, notes",
  },
  facts: {
    class: 'canonical',
    home: { in: 'indexeddb', database: 'person', store: 'facts' },
    holds: 'Facts, encrypted: eaten, done, partly, not today, sets, activities, measurements',
  },
  settings: {
    class: 'canonical',
    home: { in: 'indexeddb', database: 'person', store: 'settings' },
    holds: 'One entry per setting, its value encrypted',
  },
  meta: {
    class: 'operational',
    home: { in: 'indexeddb', database: 'person', store: 'meta' },
    holds: "The person's key, which the browser uses but hands to no script, whose database this is, and this device's change counter",
  },
  startupMirror: {
    class: 'device-only',
    home: { in: 'localStorage', key: 'startupMirror' },
    holds: 'A disposable copy of theme, language, scale, presentation and active profile, for the first paint',
  },
  deviceOnly: {
    class: 'device-only',
    home: { in: 'localStorage', key: 'deviceOnly' },
    holds: 'Hints seen and permissions asked on this device',
  },
  storageHealth: {
    class: 'operational',
    home: { in: 'localStorage', key: 'storageHealth' },
    holds: 'When data was last saved here, so a cleared database is noticed (the recovery marker)',
  },
  workedOut: {
    class: 'derived',
    home: { in: 'nowhere' },
    holds: 'Due, kept and not-today states, rotation, nutrient totals, findings, records, streaks, volume',
  },
} as const satisfies Readonly<Record<string, DataFamily>>;
