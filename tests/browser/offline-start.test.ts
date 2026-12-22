/**
 * The offline-start budget (BUILD §3: "Tapping the icon to a usable Today, offline, after the first visit,
 * under 1 second on a phone"), in Chromium with the network off and the CPU slowed four times. From
 * opening the address in a new window to the first frame after Today is drawn from the stored settings;
 * the middle of five, judged by the budget harness's own `judge`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PERFORMANCE_BUDGETS } from '../../contracts/performance-budgets.ts';
import { judge } from '../../tools/budgets.ts';
import { chromiumOnly, goOffline } from './engine.ts';
import { journey, makePerson, openApp, openHarness, site } from './pages.ts';

const PHONE_SLOWDOWN = 4;
const TRIES = 5;

describe('the offline-start budget', () => {
  it('shows a usable Today within the budget, offline, on a slowed CPU', { skip: chromiumOnly("only it can be slowed to a phone's speed") }, async (t) => {
    const times: number[] = [];
    await journey(async (context) => {
      const harness = await openHarness(context);
      await makePerson(harness, { name: 'Owner', lang: 'en', presentation: 'everything', theme: 'auto', scale: 1 });
      await harness.close();
      const visit = await openApp(context);
      await visit.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
      await visit.close();
      await goOffline(context, site);

      await context.addInitScript(() => {
        const watch = new MutationObserver(() => {
          if (document.documentElement.dataset['start'] !== 'ready' || document.querySelector('main[data-screen="today"] h1') === null) return;
          watch.disconnect();
          requestAnimationFrame(() => {
            setTimeout(() => {
              Reflect.set(window, 'todayShown', performance.now());
            });
          });
        });
        watch.observe(document, { subtree: true, childList: true, attributes: true });
      });
      for (let attempt = 0; attempt < TRIES; attempt += 1) {
        const page = await context.newPage();
        const session = await context.newCDPSession(page);
        await session.send('Emulation.setCPUThrottlingRate', { rate: PHONE_SLOWDOWN });
        await page.goto(`${site.origin}/`);
        await page.waitForFunction(() => 'todayShown' in window);
        const shown = await page.evaluate(() => {
          const at: unknown = Reflect.get(window, 'todayShown');
          return at;
        });
        assert.ok(typeof shown === 'number');
        times.push(shown);
        await page.close();
      }
    }, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    const budget = PERFORMANCE_BUDGETS.startOffline;
    const middle = [...times].sort((a, b) => a - b)[Math.floor(TRIES / 2)] ?? Number.NaN;
    t.diagnostic(`startOffline: ${middle.toFixed(0)} of ${String(budget.limit)} ${budget.unit} (tries ${times.map((time) => time.toFixed(0)).join(', ')})`);
    assert.ok(judge(budget, middle).within, `Today took ${middle.toFixed(0)} ms; the budget is ${String(budget.limit)} ms`);
  });
});
