/**
 * `npm run icons`: draws the app's icon files again from their one drawing, after it changes. It is here
 * rather than in `build/` because Playwright's types need the DOM (BUILD §2, the browser-test project).
 */

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { DRAWING, ICON_FILES } from '../../tools/icons.ts';
import { ROOT } from '../../tools/repo.ts';
import { drawIcon } from './draw-icon.ts';

const svg = fs.readFileSync(path.join(ROOT, DRAWING), 'utf8');
const browser = await chromium.launch();
try {
  for (const icon of ICON_FILES) {
    const png = await drawIcon(browser, svg, icon);
    fs.writeFileSync(path.join(ROOT, icon.file), png);
    console.log(`${icon.file}: ${String(png.byteLength)} bytes`);
  }
} finally {
  await browser.close();
}
