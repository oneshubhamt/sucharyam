/**
 * Records a person has only one of (the study setup, the programme): reading, saving and removing it. If two devices
 * each made one, the later is the one that holds. Nothing is decided over one this version cannot read (data rules 1
 * and 4).
 */

import { latestOf, type Envelope } from '../domain/envelope.ts';
import { canonicalJson, type KindDeclaration } from '../domain/kinds.ts';
import { StorageRefused, type ReadTx, type WriteTx } from '../domain/store.ts';

/** What reading it found. Unknown is not empty: `held` says one is there that cannot be read. */
export interface OnlyOne<E> {
  readonly entry: E | null;
  readonly held: boolean;
}

export async function readOnly<E extends Envelope>(tx: ReadTx, kind: KindDeclaration<E>): Promise<OnlyOne<E>> {
  const { entries, held } = await tx.list(kind);
  return { entry: latestOf(entries), held: held > 0 };
}

async function readable<E extends Envelope>(tx: ReadTx, kind: KindDeclaration<E>): Promise<E | null> {
  const { entry, held } = await readOnly(tx, kind);
  if (held) throw new StorageRefused('held', `The ${kind.kind} is in a format this version cannot read.`);
  return entry;
}

/** Saves it; nothing is written if it is already so. */
export async function saveOnly<E extends Envelope, C extends object>(tx: WriteTx, kind: KindDeclaration<E, C>, content: C): Promise<void> {
  const seen = await readable(tx, kind);
  if (seen === null) {
    tx.create(kind, content);
    return;
  }
  const own = Object.fromEntries(Object.entries(seen).filter(([field]) => kind.fields.includes(field)));
  if (canonicalJson(own) !== canonicalJson(content)) await tx.replace(kind, seen, content);
}

export async function removeOnly<E extends Envelope>(tx: WriteTx, kind: KindDeclaration<E>): Promise<void> {
  await readable(tx, kind);
  for (const entry of (await tx.list(kind)).entries) await tx.remove(kind, entry);
}
