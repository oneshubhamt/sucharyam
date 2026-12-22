/**
 * The browser the journeys run in (BUILD §3): Chromium, or with `npm run test:safari` WebKit, the engine
 * of Safari and of every browser on an iPhone. It is Playwright's own build of it, on Linux: close to
 * Safari, not Safari itself, so an iPhone is still tried by hand.
 */

import { chromium, webkit, type Browser, type BrowserContext } from 'playwright';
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

export function launchBrowser(): Promise<Browser> {
  return ENGINES[ENGINE].launch();
}
