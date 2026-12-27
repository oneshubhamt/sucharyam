/**
 * The library of exercises (STATUS, package S.2c), in a real browser, on the app as it ships: the owner's sister goes
 * through every exercise, one after another, and a patient does not come upon it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Page } from 'playwright';
import { exercisesByHeading } from '../../source/app/library.ts';
import { RULES } from '../../source/core/rules.ts';
import { LANGUAGES } from '../../source/domain/choices.ts';
import { wordsFor } from '../../source/ui/kit/words/words.ts';
import { KEEPS_UP, pictureEvery } from './engine.ts';
import { journey, makePerson, openApp, openHarness } from './pages.ts';
import { firstRun, passes, PHONE, screen, throughDoor } from './phone.ts';

const STILL = { ...PHONE, reducedMotion: 'reduce' } as const;
const ALL = exercisesByHeading().flatMap(({ exercises }) => exercises);

const titleIs = async (page: Page, title: string): Promise<void> => {
  await page.waitForFunction((expected) => document.querySelector('main h1')?.textContent === expected, title);
};

describe('the library of exercises', () => {
  for (const lang of LANGUAGES) {
    it(`lists every exercise under its heading, and opens one: ${lang}`, async () => {
      await journey(async (context) => {
        const words = wordsFor(lang);
        const page = await firstRun(context, lang);
        await throughDoor(page, 'library');
        assert.deepEqual(await page.locator('main h2').allTextContents(), exercisesByHeading().map(({ heading }) => words[`library.${heading}`]));
        assert.equal(await page.locator('main ul button').count(), ALL.length);
        assert.equal(await page.locator('.unchecked-mark').count(), ALL.filter(({ checked }) => checked === null).length);
        await passes(page, 'the library');

        await page.tap(`#library-${ALL[0]?.id ?? ''}`);
        await screen(page, 'exercise');
        await titleIs(page, ALL[0]?.name[lang] ?? '');
        await passes(page, 'an exercise');
      }, STILL);
    });
  }

  it('draws the small pictures as they come near the screen, not all at once', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'library');
      const drawn = page.locator('.picture-place canvas');
      await drawn.first().waitFor();
      assert.ok((await drawn.count()) < ALL.length / 2, 'those far below are not drawn yet');
      const last = page.locator('.picture-place').last();
      await last.scrollIntoViewIfNeeded();
      await last.locator('canvas').waitFor();
    }, STILL);
  });

  it('begins to watch a picture’s size only on a frame, never while sizes are being told', async () => {
    await journey(async (context) => {
      // Safari's engine calls the other an error, now and then: only when a picture's data arrives at that very moment.
      await context.addInitScript(() => {
        const frame = window.requestAnimationFrame.bind(window);
        let onFrame = false;
        window.requestAnimationFrame = (callback) => frame((time) => {
          onFrame = true;
          callback(time);
          onFrame = false;
        });
        window.ResizeObserver = class extends ResizeObserver {
          override observe(target: Element, options?: ResizeObserverOptions): void {
            document.documentElement.dataset[onFrame ? 'watchedOnFrame' : 'watchedTooSoon'] = 'yes';
            super.observe(target, options);
          }
        };
      });
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'library');
      await page.waitForFunction(() => document.documentElement.dataset['watchedOnFrame'] ?? document.documentElement.dataset['watchedTooSoon']);
      assert.equal(await page.locator('html').getAttribute('data-watched-too-soon'), null);
    }, STILL);
  });

  it('keeps the place of the moving figure while it comes, and when a slow phone turns to its still pictures, so that nothing below it moves under a finger', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      const every = await pictureEvery(page, KEEPS_UP);
      // It counts from when the page is opened.
      await page.reload();
      await screen(page, 'today');
      await throughDoor(page, 'library');
      await page.evaluate(() => {
        new MutationObserver(() => {
          const place = document.querySelector('.figure-place');
          if (place === null) return;
          const heights = new Set((document.body.dataset['heights'] ?? '').split(' ').filter(Boolean));
          document.body.dataset['heights'] = [...heights.add(String(Math.round(place.getBoundingClientRect().height)))].join(' ');
        }).observe(document.body, { subtree: true, childList: true });
      });
      await page.tap('#library-bridge');
      await page.waitForSelector('.figure-place canvas');
      await every(300);
      await page.waitForSelector('.figure-place .figure-stills canvas', { timeout: 90_000 });
      assert.match((await page.getAttribute('body', 'data-heights')) ?? '', /^\d+$/u, 'one height throughout');
      // The next exercise begins with its still pictures.
      await page.tap('#library-next');
      await page.waitForSelector('.figure-place > .figure-stills canvas');
      assert.match((await page.getAttribute('body', 'data-heights')) ?? '', /^\d+$/u, 'and in the next one');
    }, PHONE);
  });

  it('goes through them all, one after another, and ends at the list', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'library');
      await page.tap(`#library-${ALL[0]?.id ?? ''}`);
      for (const [index, { name, steps, checked }] of ALL.entries()) {
        await titleIs(page, name.en);
        assert.equal(await page.locator('.steps li').count(), steps.length);
        assert.equal(await page.locator('.unchecked').count(), checked === null ? 1 : 0);
        // A tap just after one page took another's place answers nothing (`RULES.settleSeconds`).
        await page.waitForSelector('main:not(.settling)');
        await page.tap(index === ALL.length - 1 ? '#library-end' : '#library-next');
      }
      await screen(page, 'library');
    }, STILL);
  });

  it('goes back to the list with the phone’s own back, and stays behind the door', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'library');
      await page.tap('#library-bridge');
      await titleIs(page, 'Bridge');
      await page.goBack();
      await screen(page, 'library');
      await page.goto(`${new URL(page.url()).origin}/#/today`);
      await screen(page, 'today');
      for (const hash of ['#/library', '#/exercise']) {
        await page.evaluate((address) => { location.hash = address; }, hash);
        await screen(page, 'family');
      }
    }, STILL);
  });

  it('stays on a small phone with the largest text', async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      await makePerson(harness, { name: 'Maa', lang: 'kn', presentation: 'simple', theme: 'dark', scale: RULES.textScaleMax });
      await harness.close();
      const page = await openApp(context);
      await screen(page, 'today');
      await throughDoor(page, 'library');
      await passes(page, 'the library', RULES.textScaleMax);
      await page.tap('#library-walking');
      await screen(page, 'exercise');
      await passes(page, 'an exercise', RULES.textScaleMax);
    }, { ...STILL, viewport: { width: 320, height: 640 } });
  });
});
