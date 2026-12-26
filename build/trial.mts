/**
 * npm run trial: builds the app for trying out, and serves it from this computer until stopped. In this copy a plan that
 * nobody has checked can be given, and every screen of it says so; `npm run stage` never makes one. Its data is
 * separate from the staged app's (`npm run launch`). `npm run trial -- study` tries the study's copy.
 *
 * Its study's file is made for a practice key, new each time, which is left beside the app for the reader (`npm run reader`).
 */

import fs from 'node:fs';
import path from 'node:path';
import { HOSTING_TARGETS, RELEASE_CONFIG } from '../release.config.ts';
import { isOneOf } from '../source/domain/choices.ts';
import { inGroups } from '../source/domain/copy-code.ts';
import { buildApp } from '../tools/build-app.ts';
import { practiceKey } from '../tools/practice-key.ts';
import { ROOT } from '../tools/repo.ts';
import { serveFolder } from '../tools/serve.ts';

const PORT = 8767;
const KEY_FILE = 'dist/practice-key.txt';

const [target = 'family'] = process.argv.slice(2);
if (!isOneOf(HOSTING_TARGETS, target)) {
  console.error(`Say which copy: ${HOSTING_TARGETS.join(' or ')}.`);
  process.exit(1);
}
const { file, publicLine, code } = await practiceKey();
const { name, id } = RELEASE_CONFIG.editions[target];
const { outDir } = await buildApp({ outDir: 'dist/trial', trial: true, edition: { id, name, studyKeys: [publicLine] } });
fs.writeFileSync(path.join(ROOT, KEY_FILE), file.text, 'utf8');
const served = await serveFolder(outDir, { port: PORT }).catch((error: unknown) => {
  console.error(`Port ${String(PORT)} could not be opened; is a trial already running? ${String(error)}`);
  process.exit(1);
});
console.log(`${name}, for trying out: ${served.origin}/  Stop with Ctrl+C.
The study's file opens in the reader with ${KEY_FILE} and the code ${inGroups(code)}.`);
