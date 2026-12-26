/** What every file of the app has done to it (`domain/file-outline.ts`): encrypted beside its head, then summed. */

import { PRODUCTION_LIMITS } from '../../../contracts/production-limits.ts';
import { checkNumber, headText, readOutline, summedText, type FileKind, type FileOutline, type FileReading } from '../../domain/file-outline.ts';
import { canonicalJson } from '../../domain/kinds.ts';
import { hex, type Bytes } from '../../domain/sealed.ts';
import type { SealedFile } from '../../domain/store.ts';
import { fromBase64, textOf, toBase64, utf8 } from './bytes.ts';

/** The part of the browser that files are made with (`StorageEnvironment` has it). */
export interface Engine {
  readonly subtle: SubtleCrypto;
  readonly randomBytes: (count: number) => Bytes;
}
type Head = Readonly<Record<string, unknown>>;

export const CIPHER = { name: 'AES-GCM', length: PRODUCTION_LIMITS.keyBits } as const;

async function sumOf(engine: Engine, file: Head): Promise<string> {
  return hex(new Uint8Array(await engine.subtle.digest('SHA-256', utf8(summedText(file)))));
}

export const newNonce = (engine: Engine): string => toBase64(engine.randomBytes(PRODUCTION_LIMITS.sealedNonceBytes));

/** Encrypts `content` with `key`, bound to everything readable beside it, and finishes the file. */
export async function sealFile(engine: Engine, head: Head & { readonly nonce: string }, key: CryptoKey, content: unknown): Promise<SealedFile> {
  const how = { name: CIPHER.name, iv: fromBase64(head.nonce), additionalData: utf8(headText(head)) };
  const sealed = toBase64(new Uint8Array(await engine.subtle.encrypt(how, key, utf8(canonicalJson(content)))));
  const file = { ...head, sealed };
  const sum = await sumOf(engine, file);
  return { text: canonicalJson({ ...file, sum }), check: checkNumber(sum) };
}

/** The outline of a file that is whole: its sum is over all of it. */
export async function readWhole<K extends FileKind>(engine: Engine, text: string, kind: K): Promise<FileReading<FileOutline<K>>> {
  const reading = readOutline(text, kind);
  if (reading.status !== 'read') return reading;
  return (await sumOf(engine, reading.value)) === reading.value.sum ? reading : { status: 'damaged' };
}

/** What a file holds, or `null` if this key does not open it. A codec has still to judge it. */
export async function openFile(engine: Engine, file: FileOutline<FileKind>, key: CryptoKey): Promise<{ readonly content: unknown } | null> {
  let plain: ArrayBuffer | Bytes;
  try {
    plain = await engine.subtle.decrypt({ name: CIPHER.name, iv: fromBase64(file.nonce), additionalData: utf8(headText(file)) }, key, fromBase64(file.sealed));
  } catch {
    return null;
  }
  try {
    const content: unknown = JSON.parse(textOf(plain));
    return { content };
  } catch {
    return { content: null };
  }
}
