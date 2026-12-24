/**
 * `npm run figure:pictures`: draws every exercise's still pictures, for phones that cannot draw the figure themselves
 * (PLAN §10), after a movement, a person or the way the figure is drawn has changed. Name movements to draw only
 * those. A test holds the pictures to the movements and people they show.
 */

import fs from 'node:fs';
import path from 'node:path';
import { build, type Plugin } from 'esbuild';
import { chromium } from 'playwright';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { KIT_BUNDLING, STYLES_ENTRY } from '../../tools/build-app.ts';
import { DRAWN_FROM_FILE, MOVEMENT_NAMES, drawnFrom, pictureOf } from '../../tools/figure/write.ts';
import { ROOT, makeScratchDir } from '../../tools/repo.ts';
import { serveFolder } from '../../tools/serve.ts';

const FOLDER = path.join(ROOT, 'content', 'figure');
const named = process.argv.slice(2);
const noPicturesYet: Plugin = {
  name: 'no pictures yet',
  setup(builder) {
    builder.onResolve({ filter: /^\.\/pictures\// }, ({ path: file }) => ({ path: file, namespace: 'no-picture' }));
    builder.onLoad({ filter: /.*/, namespace: 'no-picture' }, () => ({ contents: '', loader: 'text' }));
  },
};
/** What the pictures there now were drawn from. */
function marksNow(): object {
  const file = path.join(FOLDER, DRAWN_FROM_FILE);
  const read: unknown = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  return typeof read === 'object' && read !== null ? read : {};
}

const drawing = named.length === 0 ? MOVEMENT_NAMES : named;
const scratch = makeScratchDir('figure-pictures');
await build({
  ...KIT_BUNDLING,
  absWorkingDir: ROOT,
  entryPoints: { page: 'tests/browser/figure-pictures.ts', base: STYLES_ENTRY },
  outdir: scratch,
  entryNames: '[name]',
  // The pictures themselves may not be there yet.
  plugins: [...KIT_BUNDLING.plugins, noPicturesYet],
});
fs.writeFileSync(path.join(scratch, 'index.html'), '<!doctype html><link rel="stylesheet" href="base.css" /><script type="module" src="page.js"></script><body></body>');
const served = await serveFolder(scratch);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1300, height: 700 }, colorScheme: 'light' });
  await page.goto(`${served.origin}/`);
  await page.waitForFunction(() => 'drawn' in window);
  for (const movement of drawing) {
    for (const person of PERSON_IDS) {
      const data: unknown = await page.evaluate(`drawn(${JSON.stringify(movement)}, ${JSON.stringify(person)})`);
      const file = path.join(FOLDER, pictureOf(movement, person));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(String(data).replace('data:image/webp;base64,', ''), 'base64'));
    }
    console.log(movement);
  }
  const marks = drawing.flatMap((movement) => PERSON_IDS.map((person) => [pictureOf(movement, person), drawnFrom(movement, person)]));
  fs.writeFileSync(path.join(FOLDER, DRAWN_FROM_FILE), `${JSON.stringify(named.length === 0 ? Object.fromEntries(marks) : { ...marksNow(), ...Object.fromEntries(marks) }, null, 2)}\n`);
} finally {
  await browser.close();
  await served.close();
  fs.rmSync(scratch, { recursive: true, force: true });
}
