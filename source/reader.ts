/**
 * The entry of the study's reader (SECURITY §4): one page, built by `npm run reader` into a single file that the researcher
 * keeps and opens on her own computer. It reaches no network and no storage: its page's policy allows neither.
 */

import type { Engine } from './data/files/sealed-file.ts';
import { newCode } from './data/files/locked-file.ts';
import { openStudyFile } from './data/files/study-file.ts';
import { makeStudyKey, openStudyKey } from './data/files/study-key.ts';
import { drawReader, type ReaderWays } from './ui/reader.ts';

const engine: Engine = { subtle: crypto.subtle, randomBytes: (count) => crypto.getRandomValues(new Uint8Array(count)) };

const WAYS: ReaderWays = {
  openKey: async (text, code) => {
    const reading = await openStudyKey(engine, text, code);
    if (reading?.status !== 'read') return reading;
    const { value: key } = reading;
    return { status: 'read', value: { id: key.id, open: async (file) => openStudyFile(engine, file, key) } };
  },
  newKey: async () => {
    const code = newCode(engine);
    const { id, file, publicLine } = await makeStudyKey(engine, code);
    return { id, file: file.text, code, publicLine };
  },
};

async function start(): Promise<void> {
  if (!Reflect.has(globalThis, 'Temporal')) await import('./temporal-fallback.ts');
  const container = document.getElementById('app');
  // Safari gives a page opened from a file no encryption.
  if (container !== null) drawReader(container, Reflect.has(crypto, 'subtle') ? WAYS : null);
}

void start();
