/** Draws an icon file from the one drawing, in Chromium: for `npm run icons` and the test that holds the files to it. */

import type { Browser } from 'playwright';
import { drawingFor, type IconFile } from '../../tools/icons.ts';

export async function drawIcon(browser: Browser, svg: string, icon: IconFile): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width: icon.size, height: icon.size }, deviceScaleFactor: 1 });
  try {
    await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>${drawingFor(svg, icon)}`);
    return await page.screenshot({ omitBackground: true });
  } finally {
    await page.close();
  }
}
