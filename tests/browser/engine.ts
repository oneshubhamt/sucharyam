/**
 * The browser the journeys run in (BUILD §3): Chromium, or with `npm run test:safari` WebKit, the engine
 * of Safari and of every browser on an iPhone. It is Playwright's own build of it, on Linux: close to
 * Safari, not Safari itself, so an iPhone is still tried by hand.
 */

import assert from 'node:assert/strict';
import { chromium, errors, webkit, type Browser, type BrowserContext, type Page, type Response } from 'playwright';
import type { Served } from '../../tools/serve.ts';

const ENGINES = { chromium, webkit } as const;
export type Engine = keyof typeof ENGINES;

export const ENGINE: Engine = process.env['BROWSER_ENGINE'] === 'webkit' ? 'webkit' : 'chromium';

/** Why a test, or a step of one, runs in Chromium only; `false` where it can run. For a test's `skip`. */
export function chromiumOnly(why: string): string | false {
  return ENGINE === 'chromium' ? false : `Chromium only: ${why}`;
}

/**
 * The phone loses its network. The host stops answering, which every browser meets the same way; Chromium is
 * also told, as a phone tells it. (WebKit's own switch, in this build, breaks pages a service worker serves.)
 */
export async function goOffline(context: BrowserContext, host: Pick<Served, 'unplug'>): Promise<void> {
  host.unplug();
  if (ENGINE === 'chromium') await context.setOffline(true);
}

/**
 * Opens an address in a new page. Playwright's WebKit now and then loses the host's answer to a page's very first
 * request: the host has sent it whole, the page never hears of it, and none of the app has run (3 of about 1,300
 * openings, the harness's bare page among them; 23 Dec 2026). Only then is it asked once more, and the log says so.
 */
export async function openAddress(page: Page, address: string): Promise<void> {
  const answers: Response[] = [];
  page.once('response', (response) => {
    answers.push(response);
  });
  try {
    await page.goto(address);
  } catch (error) {
    if (ENGINE !== 'webkit' || answers.length > 0 || !(error instanceof errors.TimeoutError)) throw error;
    console.warn(`WebKit lost the host's answer to ${address}; asking once more.`);
    await page.goto(address);
  }
}

export function launchBrowser(): Promise<Browser> {
  return ENGINES[ENGINE].launch();
}

/** Waits until every address is in the app's caches. (`waitForFunction` does not wait for a promise's answer.) */
export async function untilKept(page: Page, addresses: () => Promise<readonly string[]>): Promise<void> {
  for (let tries = 0; tries < 100; tries += 1) {
    const wanted = await addresses();
    const all = await page.evaluate(async (urls) => (await Promise.all(urls.map(async (url) => caches.match(url)))).every((held) => held !== undefined), wanted);
    if (all && wanted.length > 0) return;
    await page.waitForTimeout(50);
  }
  assert.fail(`Not kept in five seconds: ${(await addresses()).join(', ')}`);
}

/** Waits until the worker is in charge and has kept what the page fetched before that: a moment after the app shows. */
export async function keptForOffline(page: Page): Promise<void> {
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await untilKept(page, async () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      return performance.getEntriesByType('resource').flatMap((entry) => (entry.name.includes('/assets/') ? [entry.name] : []));
    }),
  );
}

/** Makes it a copy for trying out: only there can a programme that nobody has checked be shown. */
export async function trying(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    // What `npm run trial` writes in the page.
    document.addEventListener('readystatechange', () => {
      const meta = document.createElement('meta');
      meta.name = 'trial';
      document.head.append(meta);
    }, { once: true });
  });
}

/** Milliseconds between pictures on a phone that draws the moving figure with ease. */
export const KEEPS_UP = 33;

/**
 * Makes the page's pictures come this many milliseconds apart, as it sees it, however quick the machine is: the figure
 * goes by that. Gives what changes it on the open page.
 */
export async function pictureEvery(page: Page, milliseconds: number): Promise<(milliseconds: number) => Promise<void>> {
  await page.addInitScript((first) => {
    let apart = first;
    window.addEventListener('pictures-apart', (event) => {
      if (event instanceof CustomEvent) apart = Number(event.detail);
    });
    const ask = window.requestAnimationFrame.bind(window);
    let now = 0;
    let at = 0;
    window.requestAnimationFrame = (draw) =>
      ask((real) => {
        // Everyone asking for the same picture is told the same time.
        if (real !== at) [at, now] = [real, now + apart];
        draw(now);
      });
  }, milliseconds);
  return (apart) => page.evaluate((detail) => void window.dispatchEvent(new CustomEvent('pictures-apart', { detail })), apart);
}
