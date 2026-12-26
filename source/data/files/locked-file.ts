/**
 * Files that a code opens (SECURITY §4): a person's saved copy, and the researcher's key file. The app makes the code; it is
 * stretched by PBKDF2 with a salt of the file's own, and what it gives encrypts the content.
 */

import { FORMAT_LEDGER } from '../../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../../contracts/production-limits.ts';
import { isCopyCode, type CopyCode } from '../../domain/copy-code.ts';
import type { FileOutline } from '../../domain/file-outline.ts';
import type { SealedFile } from '../../domain/store.ts';
import { fromBase64, toBase64, utf8 } from './bytes.ts';
import { CIPHER, newNonce, openFile, sealFile, type Engine } from './sealed-file.ts';

type LockedKind = 'saved-copy' | 'study-key';

/** Twenty digits, each as likely as any other. */
export function newCode(engine: Engine): CopyCode {
  let code = '';
  // 250 to 255 would make the first six digits a little likelier, so they are passed over.
  while (code.length < PRODUCTION_LIMITS.copyCodeDigits) for (const byte of engine.randomBytes(PRODUCTION_LIMITS.copyCodeDigits - code.length)) if (byte < 250) code += String(byte % 10);
  if (!isCopyCode(code)) throw new Error('A code was not made.');
  return code;
}

async function keyOf(engine: Engine, code: CopyCode, salt: string, rounds: number): Promise<CryptoKey> {
  const base = await engine.subtle.importKey('raw', utf8(code), 'PBKDF2', false, ['deriveKey']);
  return engine.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: rounds }, base, CIPHER, false, ['encrypt', 'decrypt']);
}

export async function lock(engine: Engine, file: LockedKind, content: unknown, code: CopyCode): Promise<SealedFile> {
  const { codeRounds: rounds, codeSaltBytes } = PRODUCTION_LIMITS;
  const salt = toBase64(engine.randomBytes(codeSaltBytes));
  const head = { file, v: FORMAT_LEDGER.files[file].current, rounds, salt, nonce: newNonce(engine) };
  return sealFile(engine, head, await keyOf(engine, code, salt, rounds), content);
}

/** What the file holds, or `null` if the code does not open it. */
export async function unlock(engine: Engine, file: FileOutline<LockedKind>, code: CopyCode): Promise<{ readonly content: unknown } | null> {
  return openFile(engine, file, await keyOf(engine, code, file.salt, file.rounds));
}
