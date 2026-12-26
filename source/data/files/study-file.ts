/**
 * The study's file (SECURITY §4): a key of its own encrypts it, and that key is sealed to each of the researcher's keys, so
 * hers opens it and so does the spare. Only the reader opens one, on her computer (`source/reader.ts`).
 */

import { FORMAT_LEDGER } from '../../../contracts/format-ledger.ts';
import type { FileReading } from '../../domain/file-outline.ts';
import { canonicalJson } from '../../domain/kinds.ts';
import { hex, type Bytes } from '../../domain/sealed.ts';
import { readStudyExport, type StudyExport } from '../../domain/study-export.ts';
import type { SealedFile } from '../../domain/store.ts';
import { fromBase64, toBase64, utf8 } from './bytes.ts';
import { open, seal } from './hpke.ts';
import { CIPHER, newNonce, openFile, readWhole, sealFile, type Engine } from './sealed-file.ts';
import type { StudyKey } from './study-key.ts';

const KIND = 'study-export';
const V = FORMAT_LEDGER.files[KIND].current;

/** Tells a researcher's key from another: the first sixteen hex digits of its SHA-256. */
export async function keyId(engine: Engine, publicBytes: Bytes): Promise<string> {
  return hex(new Uint8Array(await engine.subtle.digest('SHA-256', publicBytes))).slice(0, 16);
}

/** What the file's key is sealed beside: which file it is for, by its nonce, and for which of the keys. */
const boundTo = (id: string, nonce: string): { readonly info: Bytes; readonly aad: Bytes } => ({ info: utf8(`${KIND} ${String(V)}`), aad: utf8(canonicalJson([id, nonce])) });

export async function sealStudyFile(engine: Engine, content: StudyExport, publicKeys: readonly string[]): Promise<SealedFile> {
  if (publicKeys.length === 0) throw new Error('There is no key to make the file for.');
  const own = engine.randomBytes(CIPHER.length / 8);
  const nonce = newNonce(engine);
  const keys = await Promise.all(
    publicKeys.map(async (text) => {
      const recipient = fromBase64(text);
      const id = await keyId(engine, recipient);
      const { enc, cipher } = await seal(engine.subtle, recipient, own, boundTo(id, nonce));
      return { id, enc: toBase64(enc), sealed: toBase64(cipher) };
    }),
  );
  const key = await engine.subtle.importKey('raw', own, CIPHER.name, false, ['encrypt']);
  return sealFile(engine, { file: KIND, v: V, keys, nonce }, key, content);
}

export interface OpenedStudyFile {
  readonly content: StudyExport;
  /** Its sum, from which its check number comes. */
  readonly sum: string;
}

/** Opens a study's file with the researcher's key. `not-yours`: it was made for other keys. */
export async function openStudyFile(engine: Engine, text: string, mine: StudyKey): Promise<FileReading<OpenedStudyFile> | { readonly status: 'not-yours' }> {
  const file = await readWhole(engine, text, KIND);
  if (file.status !== 'read') return file;
  const { keys, nonce, sum } = file.value;
  const wrapped = keys.find(({ id }) => id === mine.id);
  if (wrapped === undefined) return { status: 'not-yours' };
  try {
    const own = await open(engine.subtle, mine, { enc: fromBase64(wrapped.enc), cipher: fromBase64(wrapped.sealed) }, boundTo(mine.id, nonce));
    const opened = await openFile(engine, file.value, await engine.subtle.importKey('raw', own, CIPHER.name, false, ['decrypt']));
    if (opened === null) return { status: 'damaged' };
    const content = readStudyExport(opened.content);
    return content.status === 'read' ? { status: 'read', value: { content: content.value, sum } } : content;
  } catch {
    return { status: 'damaged' };
  }
}
