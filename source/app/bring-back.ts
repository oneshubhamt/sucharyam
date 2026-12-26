/**
 * Bringing back a saved copy (PLAN §14): it is made into a database of its own, whole, and only then does it take the place
 * of what is there, which is kept. So nothing is changed by a file that is damaged, newer or not opened, and going back is
 * the same step the other way.
 */

import type { CopyCode } from '../domain/copy-code.ts';
import type { FileReading } from '../domain/file-outline.ts';
import { makeProfileId, type ProfileId } from '../domain/profile-id.ts';
import type { SavedPerson } from '../domain/saved-person.ts';
import { StorageRefused, type DeviceStore, type LockedCopy, type StoragePort } from '../domain/store.ts';
import type { IsoInstant } from '../domain/time.ts';
import { readName } from './profiles.ts';

/** Records that were kept when others took their place, and that still open. */
export interface KeptPerson {
  readonly id: ProfileId;
  readonly name: string;
  /** When others took their place. */
  readonly at: IsoInstant;
}

export interface BringBack {
  readonly read: (text: string) => Promise<FileReading<LockedCopy>>;
  readonly open: (copy: LockedCopy, code: CopyCode) => Promise<FileReading<SavedPerson> | null>;
  readonly putBack: (saved: SavedPerson) => Promise<void>;
  readonly kept: () => Promise<readonly KeptPerson[]>;
  readonly goBack: (id: ProfileId) => Promise<void>;
}

export interface BringBackParts {
  readonly storage: StoragePort;
  readonly device: DeviceStore;
  /** Whose place it takes: who is using the device now, or whose data could not be opened. */
  readonly instead: readonly ProfileId[];
  readonly random: (bytes: number) => string;
  /** Before anything takes their place, whatever is still being saved for them is waited for. */
  readonly settled: () => Promise<void>;
  /** The app starts again, as whoever it is now. */
  readonly startAgain: () => void;
}

/**
 * Does what puts another in the place of `instead`, or where nobody is, unless someone else has come to the device since this
 * page opened, from another tab: they are not this page's to replace. Either way the page then starts again, as whoever is there.
 */
export async function unlessMovedOn(device: DeviceStore, instead: readonly ProfileId[], work: () => Promise<void>): Promise<void> {
  const { profiles, held } = await device.state();
  if (profiles.length + held > 0 && !instead.some((profile) => profiles.includes(profile))) return;
  try {
    await work();
  } catch (error) {
    if (!(error instanceof StorageRefused && error.reason === 'stale')) throw error;
  }
}

export function bringBackWith({ storage, device, instead, random, settled, startAgain }: BringBackParts): BringBack {
  const nameOf = async (id: ProfileId): Promise<string | null> => {
    const opening = await storage.openPerson(id, device.device);
    if (opening.status !== 'open' && opening.status !== 'read-only') return null;
    const { name } = await opening.store.read(readName);
    opening.store.close();
    return name;
  };
  const replacing = async (work: () => Promise<void>): Promise<void> => {
    await unlessMovedOn(device, instead, work);
    startAgain();
  };
  const takeOver = async (next: ProfileId): Promise<void> => {
    if ((await nameOf(next)) === null) throw new Error('What would take their place does not open.');
    await settled();
    await device.takeOver(next, instead);
  };
  return {
    read: async (text) => storage.files.readCopy(text),
    open: async (copy, code) => copy.open(code),
    putBack: async (saved) => {
      const id = makeProfileId(random(16));
      await replacing(async () => storage.restorePerson(id, device.device, saved, async () => takeOver(id)));
    },
    kept: async () => {
      const people: KeptPerson[] = [];
      for (const { profile: id, at } of (await device.state()).kept) {
        const name = await nameOf(id);
        if (name !== null) people.push({ id, name, at });
      }
      return people;
    },
    goBack: async (id) => {
      await replacing(async () => takeOver(id));
    },
  };
}
