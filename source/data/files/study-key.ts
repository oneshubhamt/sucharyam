/**
 * The researcher's key (SECURITY §4), made and opened only by the reader, on her own computer. The public half is a line of
 * text that goes into the study's copy of the app (`release.config.ts`); the private half is a file she keeps, locked with
 * a code the reader makes. The browser never stores it.
 */

import { isPlainObject } from '../../domain/codec.ts';
import type { CopyCode } from '../../domain/copy-code.ts';
import type { FileReading } from '../../domain/file-outline.ts';
import type { Bytes } from '../../domain/sealed.ts';
import type { SealedFile } from '../../domain/store.ts';
import { fromBase64, joined, toBase64 } from './bytes.ts';
import { newKeyPair } from './hpke.ts';
import { lock, unlock } from './locked-file.ts';
import { readWhole, type Engine } from './sealed-file.ts';
import { keyId } from './study-file.ts';

export interface StudyKey {
  readonly id: string;
  readonly publicBytes: Bytes;
  readonly privateKey: CryptoKey;
}

export interface NewStudyKey {
  readonly id: string;
  /** The key file, for her to keep. */
  readonly file: SealedFile;
  /** The line for the app: the public half. */
  readonly publicLine: string;
}

export async function makeStudyKey(engine: Engine, code: CopyCode): Promise<NewStudyKey> {
  const { publicKey, privateKey } = await newKeyPair(engine.subtle);
  const pkcs8 = toBase64(new Uint8Array(await engine.subtle.exportKey('pkcs8', privateKey)));
  const publicBytes = new Uint8Array(await engine.subtle.exportKey('raw', publicKey));
  return { id: await keyId(engine, publicBytes), publicLine: toBase64(publicBytes), file: await lock(engine, 'study-key', { pkcs8 }, code) };
}

/** A coordinate as a browser writes it in a key, in base64 with two other signs and no end. */
function coordinate(value: unknown): Bytes {
  if (typeof value !== 'string') throw new TypeError('The key has no public half.');
  const text = value.replaceAll('-', '+').replaceAll('_', '/');
  return fromBase64(text.padEnd(Math.ceil(text.length / 4) * 4, '='));
}

async function readKey(engine: Engine, pkcs8: Bytes): Promise<StudyKey> {
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  const { x, y } = await engine.subtle.exportKey('jwk', await engine.subtle.importKey('pkcs8', pkcs8, curve, true, ['deriveBits']));
  const publicBytes = joined(new Uint8Array([4]), coordinate(x), coordinate(y));
  return { id: await keyId(engine, publicBytes), publicBytes, privateKey: await engine.subtle.importKey('pkcs8', pkcs8, curve, false, ['deriveBits']) };
}

/** Opens a key file; `null` if the code does not. */
export async function openStudyKey(engine: Engine, text: string, code: CopyCode): Promise<FileReading<StudyKey> | null> {
  const file = await readWhole(engine, text, 'study-key');
  if (file.status !== 'read') return file;
  const opened = await unlock(engine, file.value, code);
  if (opened === null) return null;
  const pkcs8 = isPlainObject(opened.content) ? opened.content['pkcs8'] : undefined;
  try {
    return typeof pkcs8 === 'string' ? { status: 'read', value: await readKey(engine, fromBase64(pkcs8)) } : { status: 'damaged' };
  } catch {
    return { status: 'damaged' };
  }
}
