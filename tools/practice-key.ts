/**
 * A key for trying the study's file out (`npm run trial`, the browser journeys), made afresh each time and used by no
 * patient: with it a copy of the app can make the file before the researcher has made her own.
 */

import { newCode } from '../source/data/files/locked-file.ts';
import type { Engine } from '../source/data/files/sealed-file.ts';
import { makeStudyKey, type NewStudyKey } from '../source/data/files/study-key.ts';
import type { CopyCode } from '../source/domain/copy-code.ts';

const ENGINE: Engine = { subtle: crypto.subtle, randomBytes: (count) => crypto.getRandomValues(new Uint8Array(count)) };

export async function practiceKey(): Promise<NewStudyKey & { readonly code: CopyCode }> {
  const code = newCode(ENGINE);
  return { ...(await makeStudyKey(ENGINE, code)), code };
}
