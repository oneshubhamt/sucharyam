/**
 * The storage-health marker in localStorage (DATA §2): written after every committed write, so that a
 * database the browser later empties or rolls back is noticed and said plainly. A marker written by a
 * newer version is left untouched. Failing to write it never fails the write itself: the data is
 * already safe in IndexedDB, and the marker is a safety net.
 */

import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import type { DeviceId } from '../domain/device-id.ts';
import type { LocalReading } from '../domain/local-marker.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import {
  decodeStorageHealth,
  encodeStorageHealth,
  recordGoodWrite,
  type StorageHealthMarker,
} from '../domain/storage-health.ts';
import type { StorageEnvironment } from './environment.ts';

export function readStorageHealth(environment: StorageEnvironment): LocalReading<StorageHealthMarker> {
  if (environment.localStorage === null) return { status: 'unavailable' };
  try {
    return decodeStorageHealth(environment.localStorage.getItem(LOCAL_STORAGE_KEYS.storageHealth));
  } catch {
    return { status: 'unavailable' };
  }
}

/** The highest change counter this device is known to have reached in anyone's database, so that a new one goes on from there. */
export function highestSaved(environment: StorageEnvironment, device: DeviceId): number {
  const reading = readStorageHealth(environment);
  if (reading.status !== 'read' || reading.value.device !== device) return 0;
  return Math.max(0, ...Object.values(reading.value.profiles).map(({ counter }) => counter));
}

/** Records a good write of `counter` to `profile`'s database. Returns whether the marker was written. */
export function noteGoodWrite(
  environment: StorageEnvironment,
  device: DeviceId,
  profile: ProfileId,
  counter: number,
): boolean {
  const reading = readStorageHealth(environment);
  if (reading.status === 'newer' || reading.status === 'unavailable' || environment.localStorage === null) return false;
  const marker = recordGoodWrite(reading.status === 'read' ? reading.value : null, device, profile, counter);
  try {
    environment.localStorage.setItem(LOCAL_STORAGE_KEYS.storageHealth, encodeStorageHealth(marker));
    return true;
  } catch {
    return false;
  }
}
