/**
 * npm run launch: serves the staged app from this computer until stopped, with the very headers Firebase
 * will send (BUILD §2). The port is always the same, so what is saved while trying the app is still
 * there next time; it is separate from the hosted app's data.
 */

import fs from 'node:fs';
import path from 'node:path';
import { rulesOf } from '../tools/hosting.ts';
import { ROOT } from '../tools/repo.ts';
import { serveFolder } from '../tools/serve.ts';
import { STAGE_FOLDER } from '../tools/stage.ts';

const PORT = 8766;

const stage = path.join(ROOT, STAGE_FOLDER);
const config = path.join(stage, 'firebase.json');
if (!fs.existsSync(config)) {
  console.error('Nothing is staged. Run "npm run stage" first ("npm run build" and "npm run check" clear it).');
  process.exit(1);
}
const served = await serveFolder(path.join(stage, 'public'), { port: PORT, rules: rulesOf(fs.readFileSync(config, 'utf8')) }).catch((error: unknown) => {
  console.error(`Port ${String(PORT)} could not be opened; is the launcher already running? ${String(error)}`);
  process.exit(1);
});
console.log(`Staged app: ${served.origin}/  Stop with Ctrl+C.`);
