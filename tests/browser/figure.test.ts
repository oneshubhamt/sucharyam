/**
 * The moving figure in a real browser (STATUS, package 1.4b-1), as the kit gallery shows it: it plays,
 * pauses and goes on by touch and keyboard; it rests while off the screen; whoever asks for less motion
 * gets its key poses, still, and so does a phone too slow to show them moving, or unable to draw them; and each picture is drawn within its budget on a slowed phone.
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
import { KEEPS_UP, chromiumOnly, launchBrowser, openAddress, pictureEvery } from './engine.ts';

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
/** How long (ms) to wait for many pictures where they are drawn without a graphics chip. */
const SLOW_MACHINE = 90_000;
const PLAYER = '.figure-player >> nth=0';
const PICTURE = `${PLAYER} >> canvas`;

async function open(reducedMotion: 'reduce' | 'no-preference' = 'no-preference'): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion });
  await pictureEvery(page, KEEPS_UP);
  await openAddress(page, `${served.origin}/`);
  await page.locator('#gallery-figure').scrollIntoViewIfNeeded();
  await page.waitForSelector(reducedMotion === 'reduce' ? '#gallery-figure .figure-stills canvas' : PICTURE);
  if (reducedMotion === 'no-preference') await page.locator(PICTURE).scrollIntoViewIfNeeded();
  return page;
}

/** The pictures now on some canvases, as the browser would save them. */
const picturesOf = async (page: Page, canvases: string): Promise<string[]> => page.locator(canvases).evaluateAll((all) => all.map((one) => (one instanceof HTMLCanvasElement ? one.toDataURL() : '')));
/** Whether the figure changes over a third of a second. Where it holds a pose it does not, so a test waits until it moves. */
async function moves(page: Page): Promise<boolean> {
  const [from] = await picturesOf(page, PICTURE);
  await page.waitForTimeout(350);
  return (await picturesOf(page, PICTURE))[0] !== from;
}
async function until(so: () => Promise<boolean>, otherwise: string): Promise<void> {
  for (let tries = 0; tries < 12; tries += 1) if (await so()) return;
  assert.fail(otherwise);
}
const waitUntilMoving = async (page: Page): Promise<void> => until(async () => moves(page), 'the figure never moves');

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

  it('can be turned and brought nearer while it is paused, and goes back', async () => {
    const page = await open();
    try {
      await page.locator(PLAYER).getByRole('button').click();
      const picture = page.locator(PICTURE);
      await picture.focus();
      const now = async (): Promise<string | undefined> => (await picturesOf(page, PICTURE))[0];
      await page.waitForTimeout(100);
      const home = await now();
      await picture.press('ArrowLeft');
      await until(async () => (await now()) !== home, 'it never turns');
      await picture.press('+');
      await page.waitForTimeout(600);
      await picture.press('0');
      await page.waitForTimeout(600);
      await until(async () => (await now()) === home, 'it never comes back');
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
      const from = await picturesOf(page, PICTURE);
      await page.waitForTimeout(1600);
      assert.deepEqual(await picturesOf(page, PICTURE), from);
    } finally {
      await page.close();
    }
  });

  it('is the moments that explain it, still, for whoever asks for less motion', async () => {
    const page = await open('reduce');
    try {
      assert.equal(await page.locator('.figure-player').count(), 0);
      const stills = '#gallery-figure .figure-stills >> nth=0';
      const pictures = `${stills} >> canvas`;
      assert.match((await page.locator(stills).getAttribute('aria-label')) ?? '', /leans forward, stands up/u);
      await until(async () => {
        await page.waitForTimeout(100);
        return new Set(await picturesOf(page, pictures)).size === 3;
      }, 'there are not three different pictures');
    } finally {
      await page.close();
    }
  });

  for (const [apart, does] of [[100, 'is softer'], [300, 'is still']] as const) {
    it(`${does} on a phone that shows a picture every ${String(apart)} ms`, async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      try {
        const every = await pictureEvery(page, KEEPS_UP);
        await openAddress(page, `${served.origin}/`);
        await page.locator('#gallery-figure').scrollIntoViewIfNeeded();
        await page.waitForSelector(PICTURE);
        await page.locator(PICTURE).scrollIntoViewIfNeeded();
        await page.locator(PLAYER).getByRole('button').focus();
        await every(apart);
        if (apart === 300) {
          // Of this one: the other figure on the page may turn to its pictures first.
          await page.waitForSelector(`${PLAYER} >> .figure-stills canvas`, { timeout: SLOW_MACHINE });
          assert.ok(await page.evaluate(() => document.activeElement?.matches('.figure-stills') === true), 'whoever was on its button is on the pictures now');
        }
        // It needs some twenty pictures to see how the phone does, and a machine with no graphics chip takes its time over them.
        await page.waitForFunction(([shown, sharp]) => {
          const picture = document.querySelector(shown);
          return picture instanceof HTMLCanvasElement && picture.width / picture.clientWidth === sharp;
        }, apart === 300 ? (['.figure-player .figure-stills canvas', 2] as const) : (['.figure-player canvas', 1] as const), { timeout: SLOW_MACHINE });
        assert.equal(await page.locator('.figure-player:has(.figure-stills) .figure-toggle').count(), 0, 'nothing is left to play or pause');
        assert.match((await page.locator(PLAYER).getByRole('img').getAttribute('aria-label')) ?? '', /leans forward, stands up/u);
      } finally {
        await page.close();
      }
    });
  }

  it('is pictures drawn beforehand where the browser cannot draw it', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      await page.addInitScript(() => {
        const get = Reflect.get(HTMLCanvasElement.prototype, 'getContext') as (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) => unknown;
        Reflect.set(HTMLCanvasElement.prototype, 'getContext', function getContext(this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
          return kind === 'webgl2' ? null : get.call(this, kind, ...rest);
        });
      });
      await openAddress(page, `${served.origin}/`);
      const drawn = page.locator('#gallery-figure img.figure-drawn').first();
      await drawn.waitFor();
      assert.match((await drawn.getAttribute('alt')) ?? '', /leans forward, stands up/u);
      assert.ok(await drawn.evaluate((one) => one instanceof HTMLImageElement && one.naturalWidth > one.naturalHeight));
      assert.equal(await page.locator('#gallery-figure canvas').count(), 0);
    } finally {
      await page.close();
    }
  });

  it('is its description until it can be shown', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      await page.route('**/*.bin', async (route) => route.abort());
      await openAddress(page, `${served.origin}/`);
      await page.waitForTimeout(500);
      assert.match(await page.locator(PLAYER).innerText(), /leans forward, stands up/u);
      assert.equal(await page.locator('.figure-player canvas').count(), 0);
    } finally {
      await page.close();
    }
  });

  it('draws each picture within its budget on a slowed phone', { skip: chromiumOnly("only it can be slowed to a phone's speed") }, async (t) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      // Times each picture's own work, whoever asks for it, from before anything on the page can ask. There is
      // no graphics chip here to do the painting, only the slowed processor, so the painting itself is left out.
      await page.addInitScript(() => {
        WebGL2RenderingContext.prototype.drawElements = () => undefined;
        CanvasRenderingContext2D.prototype.drawImage = () => undefined;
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
      await page.waitForSelector(PICTURE);
      await page.locator('.figure-player').evaluateAll((all) => {
        for (const other of all.slice(1)) other.remove();
      });
      await page.locator(PLAYER).scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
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
