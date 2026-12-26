/**
 * Format ledger: the one supported set of stored formats.
 *
 * This file is the authority (BUILD §2; DATA §1–2). The code that reads and writes a format takes
 * its number from here, so the two cannot drift. Data in a format newer than `current` is held,
 * not changed: it is kept out of reads and refused for writes (DATA §2, data rule 4).
 *
 * Three things are separate and never stand in for each other (Revision Director's lesson):
 * an IndexedDB layout version, a kind's format number, and the release string.
 */

export interface FormatEntry {
  /** The format this version writes. */
  readonly current: number;
  /** Every format this version can read. Older formats are listed only while a reader exists. */
  readonly readable: readonly number[];
}

export interface FormatLedger {
  /**
   * IndexedDB layout versions, per database: its stores and indexes (`STORE_LAYOUTS`), and the form its entries
   * are stored in (`source/domain/sealed.ts`). Layout 1 was not encrypted; no real record was kept in it.
   */
  readonly layouts: Readonly<Record<string, FormatEntry>>;
  /** Format numbers per kind of record and fact, and of a setting (DATA §1, the table of kinds). */
  readonly kinds: Readonly<Record<string, FormatEntry>>;
  /** Format numbers of the operational markers in the device and meta stores. */
  readonly markers: Readonly<Record<string, FormatEntry>>;
  /** The files that leave the phone (SECURITY §4), and the researcher's key file. */
  readonly files: Readonly<Record<string, FormatEntry>>;
  /** The localStorage storage-health marker: the recovery marker (DATA §2). */
  readonly storageHealth: FormatEntry;
  /** The message other tabs receive over `BroadcastChannel` when something changed. */
  readonly changeNotice: FormatEntry;
}

export const FORMAT_LEDGER = {
  layouts: {
    device: { current: 2, readable: [2] },
    person: { current: 2, readable: [2] },
  },
  kinds: {
    profile: { current: 1, readable: [1] },
    setting: { current: 1, readable: [1] },
    'study-setup': { current: 1, readable: [1] },
    programme: { current: 1, readable: [1] },
    session: { current: 1, readable: [1] },
    measurement: { current: 1, readable: [1] },
    'copy-code': { current: 1, readable: [1] },
    reminders: { current: 1, readable: [1] },
  },
  markers: {
    device: { current: 1, readable: [1] },
    active: { current: 1, readable: [1] },
    persistence: { current: 1, readable: [1] },
    library: { current: 1, readable: [1] },
    counter: { current: 1, readable: [1] },
    key: { current: 1, readable: [1] },
    listed: { current: 1, readable: [1] },
    kept: { current: 1, readable: [1] },
  },
  files: {
    'saved-copy': { current: 1, readable: [1] },
    'study-export': { current: 1, readable: [1] },
    'study-key': { current: 1, readable: [1] },
  },
  storageHealth: { current: 1, readable: [1] },
  changeNotice: { current: 1, readable: [1] },
} as const satisfies FormatLedger;
