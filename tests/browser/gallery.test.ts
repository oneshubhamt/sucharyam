/**
 * The kit gallery in a real browser (STATUS, package 1.4: "The gallery shows every component in both
 * themes and at the Simple scale; contrast checks pass"; PLAN §12, §13):
 *
 * - every component and chart shows, without an error, in light and dark, in every language, at the
 *   base size and at Simple's, on a phone, a tablet and a wide screen;
 * - every control and image has a name, every target is at least 44 px and buttons grow with the text,
 *   all text meets its contrast against what is really behind it, and nothing scrolls sideways;
 * - every control is reached by keyboard and shows where focus is, and each works by keyboard;
 * - motion stops for those who ask for less;
 * - and the audit itself finds each kind of fault it looks for.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, describe, it } from 'node:test';
import type { Browser, Page } from 'playwright';
import { RULES } from '../../source/core/rules.ts';
import { LANGUAGES, type Language } from '../../source/domain/choices.ts';
import { REM_PX } from '../../source/ui/kit/tokens.ts';
import { buildGallery } from '../../tools/build-gallery.ts';
import { ROOT, makeScratchDir, relativeTo } from '../../tools/repo.ts';
import { serveFolder, type Served } from '../../tools/serve.ts';
import { KEEPS_UP, launchBrowser, openAddress, pictureEvery } from './engine.ts';
import type { Finding } from './audit.ts';
import { audit, focusRing, listed } from './audit-run.ts';

const SECTIONS = ['buttons', 'choices', 'controls', 'surfaces', 'day', 'listen', 'reading', 'charts', 'type', 'colours', 'contrast', 'figure', 'icons'];
const CHARTS: Readonly<Record<string, number>> = { 'line-chart': 1, 'bar-chart': 1, sparkline: 1, strip: 1, ring: 3, band: 2, heatmap: 1 };
const PHONE = { width: 390, height: 844 };

interface Look {
  readonly theme: 'light' | 'dark';
  readonly lang: Language;
  readonly scale: number;
}

const LOOKS: readonly Look[] = (['light', 'dark'] as const).flatMap((theme) =>
  LANGUAGES.flatMap((lang) => [RULES.textScaleMin, RULES.simpleScale].map((scale) => ({ theme, lang, scale }))),
);

const named = (look: Look): string => `${look.theme}, ${look.lang}, ${String(look.scale)}×`;

let scratch = '';
let served: Served;
let browser: Browser;

before(async () => {
  scratch = makeScratchDir('gallery');
  const built = await buildGallery({ outDir: relativeTo(ROOT, scratch) });
  served = await serveFolder(built.outDir);
  browser = await launchBrowser();
});

after(async () => {
  await browser.close();
  await served.close();
  fs.rmSync(scratch, { recursive: true, force: true });
});

/** Opens the gallery in a look, failing on any error in the page, once fonts and motion have settled. */
async function open(look: Look, viewport = PHONE, reducedMotion: 'reduce' | 'no-preference' = 'no-preference'): Promise<{ readonly page: Page; readonly errors: string[] }> {
  const page = await browser.newPage({ viewport, reducedMotion });
  await pictureEvery(page, KEEPS_UP);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await openAddress(page, `${served.origin}/?theme=${look.theme}&lang=${look.lang}&scale=${String(look.scale)}`);
  await page.waitForSelector('main.gallery');
  // Each figure stands in for its own description once it is read.
  await page.waitForFunction(() => document.querySelector('.figure-words') === null);
  return { page, errors };
}

describe('the kit gallery', () => {
  for (const look of LOOKS) {
    it(`shows every component and chart, and passes the audit: ${named(look)}`, async () => {
      const { page, errors } = await open(look);
      try {
        const root = await page.evaluate(() => ({ lang: document.documentElement.lang, theme: document.documentElement.dataset['theme'], size: getComputedStyle(document.documentElement).fontSize }));
        assert.deepEqual(root, { lang: look.lang, theme: look.theme, size: `${String(REM_PX * look.scale)}px` });
        assert.deepEqual(await page.$$eval('main > section', (all) => all.map((section) => section.id.replace('gallery-', ''))), SECTIONS);
        for (const [kind, count] of Object.entries(CHARTS)) assert.equal(await page.locator(`svg.chart.${kind}`).count(), count, kind);
        assert.equal(await page.locator('[data-pass="false"]').count(), 0, 'every colour pair passes in this theme');
        const findings = await audit(page, look.scale);
        assert.deepEqual(findings, [], listed(findings));
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    });
  }

  for (const viewport of [{ width: 820, height: 1180 }, { width: 1440, height: 900 }]) {
    for (const look of [LOOKS[0], LOOKS.at(-1)].filter((one) => one !== undefined)) {
      it(`passes the audit ${String(viewport.width)} px wide: ${named(look)}`, async () => {
        const { page, errors } = await open(look, viewport);
        try {
          const findings = await audit(page, look.scale);
          assert.deepEqual(findings, [], listed(findings));
          assert.deepEqual(errors, []);
        } finally {
          await page.close();
        }
      });
    }
  }

  for (const theme of ['light', 'dark'] as const) {
    it(`reaches every control by keyboard and shows where focus is: ${theme}`, async () => {
      const { page } = await open({ theme, lang: 'en', scale: RULES.textScaleMin });
      try {
        const expected = await page.evaluate(() => {
          const groups = new Set<string>();
          const ids: string[] = [];
          for (const node of document.querySelectorAll('main a[href], main button, main input, main canvas[tabindex]')) {
            if (!(node instanceof HTMLElement) || node.closest('dialog') !== null || (node instanceof HTMLButtonElement && node.disabled)) continue;
            if (node instanceof HTMLInputElement && node.type === 'radio') {
              if (groups.has(node.name) || !node.checked) continue;
              groups.add(node.name);
            }
            if (node.id === '') node.id = `stop-${String(ids.length)}`;
            ids.push(node.id);
          }
          return ids;
        });
        const reached: string[] = [];
        for (let step = 0; step < expected.length + 5; step += 1) {
          await page.keyboard.press('Tab');
          const at = await page.evaluate(() => document.activeElement?.id ?? '');
          if (at === '' || reached.includes(at)) continue;
          reached.push(at);
          assert.notEqual(await focusRing(page), 'none', `${at} shows focus`);
        }
        assert.deepEqual(reached.filter((id) => expected.includes(id)), expected, 'every control, in order');
      } finally {
        await page.close();
      }
    });
  }

  it('works by keyboard: the stepper steps, the switch flips, a chip toggles, a choice moves, a sheet opens and closes', async () => {
    const { page, errors } = await open({ theme: 'light', lang: 'en', scale: RULES.textScaleMin });
    try {
      await page.focus('#sets-more');
      await page.keyboard.press('Enter');
      assert.equal(await page.textContent('#sets-value'), '4');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'sets-more', 'focus stays on the button');
      await page.focus('#numbers');
      await page.keyboard.press('Space');
      assert.equal(await page.getAttribute('#numbers', 'aria-checked'), 'false');
      await page.focus('#chip-greens');
      await page.keyboard.press('Enter');
      assert.equal(await page.getAttribute('#chip-greens', 'aria-pressed'), 'true');
      await page.focus('#meal-lunch');
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.isChecked('#meal-dinner'), true);
      await page.focus('#open-sheet');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.querySelector('#gallery-sheet')?.hasAttribute('open')), true);
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'gallery-sheet-title', 'the sheet’s heading takes focus');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.querySelector('#gallery-sheet')?.hasAttribute('open')), false);
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-sheet', 'focus returns to what opened it');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  it('says aloud what became of each thing of the day, which its mark says to the eye', async () => {
    const { page } = await open({ theme: 'light', lang: 'en', scale: RULES.simpleScale });
    try {
      assert.deepEqual(await page.$$eval('.day-marks .spoken', (all) => all.map((item) => item.textContent)), ['Morning walk: Done', 'Heel slides: Did some', 'Breathing: Not today', 'Sit to stand: Now', 'Steps: Still to do']);
    } finally {
      await page.close();
    }
  });

  it('says the steps one after another, marks the one being said, rests when pressed, and goes on from there', async () => {
    const { page } = await open({ theme: 'light', lang: 'en', scale: RULES.textScaleMin });
    const said = async (): Promise<number> => page.locator('#gallery-listen li').evaluateAll((lines) => lines.findIndex((line) => line.classList.contains('speaking')));
    const reaches = async (line: number): Promise<void> => {
      await page.waitForFunction((index) => [...document.querySelectorAll('#gallery-listen li')].findIndex((one) => one.classList.contains('speaking')) === index, line);
    };
    const button = page.locator('#gallery-listen button');
    assert.equal(await said(), -1, 'nothing speaks by itself');
    await button.click();
    await reaches(0);
    await reaches(1);
    await button.click();
    assert.equal(await said(), -1);
    assert.equal(await button.getAttribute('aria-label'), 'Hear the steps');
    await page.waitForTimeout(1500);
    assert.equal(await said(), -1, 'it rests until it is pressed again');
    await button.click();
    await reaches(1);
    assert.equal(await button.getAttribute('aria-label'), 'Stop the voice');
    await reaches(2);
    await reaches(-1);
    await button.click();
    await reaches(0);
    // Whoever goes on to something else is not followed there by the voice.
    const place = await button.elementHandle();
    await page.locator('#gallery-listen').evaluate((section) => { section.remove(); });
    await page.waitForTimeout(800);
    assert.equal(await place.getAttribute('aria-label'), 'Hear the steps');
    await page.close();
  });

  it('says a page paragraph by paragraph, in the same way', async () => {
    const { page } = await open({ theme: 'light', lang: 'en', scale: RULES.textScaleMin });
    const button = page.locator('#gallery-reading button');
    assert.equal(await button.getAttribute('aria-label'), 'Hear this page');
    await button.click();
    for (const index of [1, 2]) await page.waitForSelector(`#gallery-reading .reading > p:nth-of-type(${String(index)}).speaking`);
    await page.close();
  });

  it('stops motion for those who ask for less', async () => {
    const { page } = await open({ theme: 'light', lang: 'en', scale: RULES.textScaleMin }, PHONE, 'reduce');
    try {
      const motion = await page.evaluate(() => ({
        base: getComputedStyle(document.documentElement).getPropertyValue('--duration-base').trim(),
        longest: Math.max(0, ...[...document.querySelectorAll('.chart *')].map((node) => Number.parseFloat(getComputedStyle(node).animationDuration) * 1000)),
      }));
      assert.equal(motion.base, '0ms');
      assert.ok(motion.longest <= 0.01, `the charts draw at once (${String(motion.longest)} ms)`);
    } finally {
      await page.close();
    }
  });

  it('finds each kind of fault it looks for', async () => {
    const { page } = await open({ theme: 'light', lang: 'en', scale: RULES.textScaleMin });
    try {
      await page.evaluate(() => {
        const nameless = document.querySelector('#sets-more');
        nameless?.removeAttribute('aria-label');
        const faint = document.querySelector('#gallery-card p');
        if (faint instanceof HTMLElement) faint.style.color = '#b8b2aa';
        const small = document.querySelector('#chip-millet');
        if (small instanceof HTMLElement) small.style.minHeight = '30px';
        if (small instanceof HTMLElement) small.style.height = '30px';
        const short = document.querySelector('#open-sheet');
        if (short instanceof HTMLElement) short.style.minHeight = '44px';
        document.body.append(Object.assign(document.createElement('div'), { style: 'width: 2000px; height: 1px' }));
      });
      const findings = await audit(page, RULES.simpleScale);
      const found = (check: Finding['check'], where: string): boolean => findings.some((finding) => finding.check === check && finding.where.includes(where));
      assert.ok(found('name', '#sets-more'), 'a button with no name');
      assert.ok(found('contrast', 'Twenty minutes'), 'faint text');
      assert.ok(found('target', '#chip-millet'), 'a small target');
      assert.ok(found('target', '#open-sheet'), 'a button that does not grow with the text');
      assert.ok(found('overflow', 'page'), 'a page wider than the screen');
    } finally {
      await page.close();
    }
  });
});
