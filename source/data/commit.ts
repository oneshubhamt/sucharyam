/**
 * Where a person's database stands, and the one transaction that writes to it (DATA §2, SECURITY §3).
 *
 * `commit` is given finished bytes, never the key nor anything that can seal, so nothing can be encrypted while
 * its transaction is open. (Safari ends a transaction as soon as anything else is waited for; Chromium forgives it
 * for Web Crypto, so its tests would not show the mistake.)
 */

import { DATABASES, STORES } from '../../contracts/canonical-identities.ts';
import { isPlainObject } from '../domain/codec.ts';
import { readCounterMarker, type CounterMarker } from '../domain/markers.ts';
import type { SealedEntry } from '../domain/sealed.ts';
import type { Change } from '../domain/store.ts';
import { abortQuietly, readOne, transactionDone } from './idb.ts';

/**
 * Something that joins the write path's transaction: the sync engine's `changes.record(tx, kind, key)`
 * (DATA §2). It is called for each change, after the command's writes are made and before the
 * transaction can commit; anything it writes commits with them, and if it throws nothing commits.
 */
export type WriteObserver = (transaction: IDBTransaction, change: Change) => void;

/** One change, with the entry as it will be stored (`null`: it is removed). */
export interface SealedChange {
  readonly change: Change;
  readonly sealed: SealedEntry | null;
}

/**
 * The database's change counter as this transaction sees it, or `null` if its key is no longer `keyId`. It asks for
 * both at once, so what a caller asks for beside it belongs to the same moment.
 */
export async function counterIn(transaction: IDBTransaction, keyId: string): Promise<number | null> {
  const meta = transaction.objectStore(STORES.meta);
  const [counter, key] = await Promise.all([readOne(meta, 'counter'), readOne(meta, 'key')]);
  const reading = readCounterMarker(counter);
  if (reading.status !== 'read') throw new Error("This person's database has lost its change counter.");
  return isPlainObject(key) && key['id'] === keyId ? reading.entry.value : null;
}

/**
 * Makes every write, the observers' writes and the raised counter in one strict-durability transaction, if the
 * database still stands where the command read it: the counter one below `marker`'s, under the same key. Says
 * whether it did; if not, or if anything fails, nothing is written.
 */
export async function commit(
  database: IDBDatabase,
  keyId: string,
  writes: readonly SealedChange[],
  marker: CounterMarker,
  observers: readonly WriteObserver[],
): Promise<boolean> {
  const transaction = database.transaction([...DATABASES.person.stores], 'readwrite', { durability: 'strict' });
  const done = transactionDone(transaction);
  // Handled at once, so an abort before the end is reported here, not as unhandled.
  void done.catch(() => undefined);
  try {
    if ((await counterIn(transaction, keyId)) !== marker.value - 1) {
      transaction.abort();
      return false;
    }
    for (const { change, sealed } of writes) {
      const store = transaction.objectStore(change.store);
      if (sealed === null) store.delete(change.id);
      else if (change.before === null) store.add(sealed);
      else store.put(sealed);
    }
    for (const { change } of writes) {
      for (const observer of observers) observer(transaction, change);
    }
    transaction.objectStore(STORES.meta).put(marker);
  } catch (error) {
    abortQuietly(transaction);
    await done.catch(() => undefined);
    throw error;
  }
  await done;
  return true;
}
