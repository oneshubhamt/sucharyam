/**
 * The moving figure in a real browser (STATUS, package 1.4b-1), as the kit gallery shows it: it plays,
 * pauses and goes on by touch and keyboard; it rests while off the screen; whoever asks for less motion
 * gets its key poses, still; and each picture is drawn within its budget on a slowed phone.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, describe, it } from 'node:test';
import type { Browser, Page } from 'playwright';
import { PERFORMANCE_BUDGETS } from '../../contracts/performance-budgets.ts';
import { judge } from '../../tools/budgets.ts';
import { buildGallery } from '../../tools/build-gallery.ts';
import { ROOT, makeScratchDir, relativeTo } from '../../tools/repo.ts';
import { serveFolder, type Served } from '../../tools/serve.ts';
import { chromiumOnly, launchBrowser, openAddress } from './engine.ts';

let scratch = '';
let served: Served;
let browser: Browser;

before(async () => {
  scratch = makeScratchDir('figure');
  const built = await buildGallery({ outDir: relativeTo(ROOT, scratch) });
  served = await serveFolder(built.outDir);
  browser = await launchBrowser();
});

after(async () => {
  await browser.close();
  await served.close();
  fs.rmSync(scratch, { recursive: true, force: true });
});

const PHONE_SLOWDOWN = 4;
const PLAYER = '.figure-player >> nth=0';

async function open(reducedMotion: 'reduce' | 'no-preference' = 'no-preference'): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion });
  await openAddress(page, `${served.origin}/`);
  await page.waitForSelector('#gallery-figure');
  await page.locator('.figure-stills').last().scrollIntoViewIfNeeded();
  if (reducedMotion === 'no-preference') await page.locator(PLAYER).scrollIntoViewIfNeeded();
  return page;
}

const headOf = async (page: Page): Promise<string | null> => page.locator(PLAYER).locator('.figure-skin').first().getAttribute('d');
/** Whether the figure changes over a third of a second. Where it holds a pose it does not, so a test waits until it moves. */
async function moves(page: Page): Promise<boolean> {
  const from = await headOf(page);
  await page.waitForTimeout(350);
  return (await headOf(page)) !== from;
}
const waitUntilMoving = async (page: Page): Promise<void> => {
  for (let tries = 0; tries < 12; tries += 1) if (await moves(page)) return;
  assert.fail('the figure never moves');
};

describe('the moving figure', () => {
  it('plays, pauses where it is, and goes on, by touch and by keyboard', async () => {
    const page = await open();
    try {
      await waitUntilMoving(page);
      const toggle = page.locator(PLAYER).getByRole('button');
      assert.equal(await toggle.getAttribute('aria-label'), 'Pause');
      await toggle.click();
      assert.equal(await toggle.getAttribute('aria-label'), 'Play');
      assert.equal(await moves(page), false, 'paused, it stays');
      await toggle.press('Enter');
      await waitUntilMoving(page);
      assert.match((await page.locator(PLAYER).getByRole('img').getAttribute('aria-label')) ?? '', /leans forward, stands up/u);
    } finally {
      await page.close();
    }
  });

  it('rests while it is off the screen', async () => {
    const page = await open();
    try {
      await waitUntilMoving(page);
      await page.evaluate(() => {
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(200);
      const from = await headOf(page);
      await page.waitForTimeout(1600);
      assert.equal(await headOf(page), from);
    } finally {
      await page.close();
    }
  });

  it('is its key poses, still, for whoever asks for less motion', async () => {
    const page = await open('reduce');
    try {
      assert.equal(await page.locator('.figure-player').count(), 0);
      const stills = page.locator('#gallery-figure .figure-stills').first();
      assert.equal(await stills.locator('svg').count(), 3);
      assert.match((await stills.getAttribute('aria-label')) ?? '', /leans forward, stands up/u);
      const paths = await stills.locator('svg').evaluateAll((all) => all.map((one) => one.querySelector('.figure-skin')?.getAttribute('d')));
      assert.equal(new Set(paths).size, 3, 'three different poses');
    } finally {
      await page.close();
    }
  });

  it('draws each picture within its budget on a slowed phone', { skip: chromiumOnly("only it can be slowed to a phone's speed") }, async (t) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      // Times each picture's own work, whoever asks for it, from before anything on the page can ask.
      await page.addInitScript(() => {
        const ask = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (draw) =>
          ask((now) => {
            const started = performance.now();
            draw(now);
            document.body.getBoundingClientRect();
            performance.measure('picture', { start: started });
          });
      });
      await page.goto(`${served.origin}/`);
      await page.locator('.figure-player').last().evaluate((other) => {
        other.remove();
      });
      await page.locator(PLAYER).scrollIntoViewIfNeeded();
      await waitUntilMoving(page);
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', { rate: PHONE_SLOWDOWN });
      await page.evaluate(() => {
        performance.clearMeasures('picture');
      });
      await page.waitForTimeout(2000);
      const spent = await page.evaluate(() => performance.getEntriesByName('picture').map(({ duration }) => duration).sort((a, b) => a - b));
      const verdict = judge(PERFORMANCE_BUDGETS.figureMoment, spent[Math.floor(spent.length / 2)] ?? Number.NaN);
      t.diagnostic(`figureMoment: ${verdict.value.toFixed(1)} of ${String(verdict.limit)} ms, over ${String(spent.length)} pictures`);
      assert.ok(verdict.within, `a picture takes ${verdict.value.toFixed(1)} ms; the budget is ${String(verdict.limit)}`);
    } finally {
      await page.close();
    }
  });
});
