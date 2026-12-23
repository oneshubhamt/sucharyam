/**
 * npm run trial: builds the app for trying out, and serves it from this computer until stopped. In this copy a plan that
 * nobody has checked can be given, and every screen of it says so; `npm run stage` never makes one. Its data is
 * separate from the staged app's (`npm run launch`).
 */

import { buildApp } from '../tools/build-app.ts';
import { serveFolder } from '../tools/serve.ts';

const PORT = 8767;

const { outDir } = await buildApp({ outDir: 'dist/trial', trial: true });
const served = await serveFolder(outDir, { port: PORT }).catch((error: unknown) => {
  console.error(`Port ${String(PORT)} could not be opened; is a trial already running? ${String(error)}`);
  process.exit(1);
});
console.log(`Sucharyam, for trying out: ${served.origin}/  Stop with Ctrl+C.`);
