/**
 * Setting up a patient's phone (STATUS, package S.1: "The owner's sister sets up a test patient's phone
 * in each language"), in a real browser, on the app as it ships.
 *
 * - From an empty phone to one handed over, by touch, in English, Hindi and Kannada: every step speaks
 *   the chosen language, in its own typeface, and passes the kit's audit.
 * - What was saved is the study's code, the operation date and the logs, and nothing that says who.
 * - The door: a tap by mistake lands on a way back, and once the phone is handed over neither the
 *   browser's back nor an address leads into the settings.
 * - What is typed is not lost to a redraw or a failed save, and what is wrong is said beside its field.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { BrowserContext, Page } from 'playwright';
import { RULES } from '../../source/core/rules.ts';
import { LANGUAGES, type Language } from '../../source/domain/choices.ts';
import { SETTING_KEYS } from '../../source/domain/settings.ts';
import { wordsFor } from '../../source/ui/kit/words/words.ts';
import { audit, listed } from './audit-run.ts';
import { journey, makeNewer, openApp, openedEntries, openHarness, rootOf } from './pages.ts';

const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } } as const;

async function screen(page: Page, name: string): Promise<void> {
  await page.waitForSelector(`main[data-screen="${name}"]`);
}

async function passes(page: Page, where: string): Promise<void> {
  const findings = await audit(page, RULES.simpleScale);
  assert.deepEqual(findings, [], `${where}:\n${listed(findings)}`);
}

/** A first run in `lang`, as Simple. */
async function firstRun(context: BrowserContext, lang: Language): Promise<Page> {
  const page = await openApp(context);
  await page.tap(`#first-run-${lang}`);
  await screen(page, 'first-run-who');
  await page.tap('#first-run-simple');
  await screen(page, 'today');
  return page;
}

/** Answers what is asked before the phone is handed over, and hands it over. */
async function handOver(page: Page, still: readonly string[] = ['lock', 'icon']): Promise<void> {
  for (const check of still) await page.tap(`#handover-${check}`);
  await page.tap('#setup-handover');
  await screen(page, 'today');
}

/** From the day, through the door, to the study setup. */
async function toSetup(page: Page): Promise<void> {
  await page.tap('#family-door');
  await screen(page, 'family');
  await page.tap('#door-open');
  await screen(page, 'settings');
  await page.tap('#settings-setup');
  await screen(page, 'setup');
}

/** A day some way off, as a date field takes it. */
async function dayFrom(page: Page, days: number): Promise<string> {
  return page.evaluate((ahead) => Temporal.Now.plainDateISO().add({ days: ahead }).toString(), days);
}

type Entries = readonly Readonly<Record<string, unknown>>[];

/** Everything the person's database holds: how many entries of each kind, their names and their study setups, opened. */
async function stored(context: BrowserContext, profile: string): Promise<{ counts: Readonly<Record<string, number>>; names: Entries; setups: Entries }> {
  const harness = await openHarness(context);
  const counts = await harness.evaluate(async (id) => window.harness.counts(id), profile);
  const [names, setups] = [await openedEntries(harness, profile, 'profile'), await openedEntries(harness, profile, 'study-setup')];
  await harness.close();
  return { counts, names, setups };
}

describe("setting up a patient's phone", () => {
  for (const lang of LANGUAGES) {
    it(`from an empty phone to one handed over: ${lang}`, async () => {
      await journey(async (context) => {
        const words = wordsFor(lang);
        const page = await firstRun(context, lang);
        assert.equal((await rootOf(page)).lang, lang);
        assert.equal(await page.textContent('main h1'), words['simple.today']);
        assert.equal(await page.textContent('#family-door'), words['simple.family'], 'no study yet: the family’s door');
        await passes(page, 'the day');

        await toSetup(page);
        assert.equal(await page.textContent('main h1'), words['setup.title']);
        await page.fill('#study-code', 'tkr 012');
        const operation = await dayFrom(page, 21);
        await page.fill('#operation-day', operation);
        await page.tap('#log-weekly-steps');
        assert.equal(await page.getAttribute('#log-weekly-steps', 'aria-checked'), 'true');
        assert.equal(await page.inputValue('#study-code'), 'tkr 012', 'turning a log on keeps what was typed');
        await passes(page, 'the form');
        await page.tap('#setup-save');
        await page.waitForSelector('#study-saved');
        const shown = await page.locator('#study-saved .row-value').allTextContents();
        assert.equal(shown[0], 'TKR-012');
        assert.match(shown[1] ?? '', new RegExp(String(Temporal.PlainDate.from(operation).year), 'u'));
        assert.equal(shown[2], words['log.weekly-steps']);
        await passes(page, 'the setup, saved');
        assert.equal(await page.locator('[data-notice="notice.persistence"]').count(), 1, 'she is told the browser may clear the data');

        // Handing over asks about the screen lock and the icon first (SECURITY §3), and says why for each still off.
        await page.tap('#setup-handover');
        await screen(page, 'setup');
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'handover-lock');
        assert.deepEqual(await page.locator('#handover .wrong').allTextContents(), [words['setup.lock.why'], words['setup.icon.why']]);
        await passes(page, 'what to check before handing over');
        await page.tap('#handover-lock');
        assert.deepEqual(await page.locator('#handover .wrong').allTextContents(), [words['setup.icon.why']]);
        await handOver(page, ['icon']);
        assert.equal(await page.textContent('#family-door'), words['simple.study-door'], 'the door now names who it is for');
        assert.equal(await page.locator('.notices .line').count(), 0, 'nor a line only whoever keeps the phone can act on');
        assert.equal(await page.locator('#undo').count(), 0, 'nothing of the setup is left for the patient to undo');
        await passes(page, 'the patient’s day');

        const { profile } = await rootOf(page);
        assert.ok(profile !== null);
        const { counts, names, setups } = await stored(context, profile);
        assert.deepEqual(counts, { profile: 1, setting: SETTING_KEYS.length, 'study-setup': 1 }, 'nothing else is there');
        assert.deepEqual(names.map((entry) => entry['name']), [words['profile.defaultName']], 'the name says no more than "me"');
        assert.deepEqual(Object.keys(names[0] ?? {}).sort(), ['at', 'id', 'kind', 'name', 'rev', 'v']);
        const [setup] = setups;
        assert.deepEqual(Object.keys(setup ?? {}).sort(), ['at', 'code', 'id', 'kind', 'logs', 'operationDay', 'rev', 'v']);
        assert.deepEqual([setup?.['code'], setup?.['operationDay'], setup?.['logs']], ['TKR-012', operation, ['weekly-steps']]);
      }, PHONE);
    });
  }

  it("draws each language in its own typeface, Kannada's joiners included", async () => {
    await journey(async (context) => {
      const page = await openApp(context);
      await page.tap('#first-run-kn');
      await screen(page, 'first-run-who');
      await page.evaluate(async () => document.fonts.ready);
      const loaded = await page.evaluate(() => [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll(/["']/gu, '')));
      assert.ok(loaded.includes('Noto Sans Kannada'), loaded.join(', '));
      const family = await page.evaluate(() => getComputedStyle(document.documentElement).fontFamily);
      assert.ok(family.indexOf('Kannada') < family.indexOf('Devanagari'), family);
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).lineHeight === `${String(16 * 1.65)}px`), true, 'room for the letters under letters');
    }, PHONE);
  });
});

describe("the patient's day", () => {
  it('turns to the new date when the app is opened again on another day', async () => {
    await journey(async (context) => {
      await context.addInitScript(() => {
        const real = Temporal.Now.instant.bind(Temporal.Now);
        Temporal.Now.instant = () => real().add({ hours: Number(document.documentElement.dataset['hoursOn'] ?? '0') });
      });
      const page = await firstRun(context, 'en');
      const before = await page.textContent('.day-date');
      await page.evaluate(() => {
        document.documentElement.dataset['hoursOn'] = '24';
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction((old) => document.querySelector('.day-date')?.textContent !== old, before);
    }, PHONE);
  });
});

describe('the door', () => {
  it('meets a tap by mistake with a way back', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'kn');
      await page.tap('#family-door');
      await screen(page, 'family');
      await page.tap('#door-back');
      await screen(page, 'today');
      await page.goBack();
      await screen(page, 'family');
    }, PHONE);
  });

  it('is closed again once the phone is handed over: neither back nor an address leads into the settings', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-012');
      await page.tap('#setup-save');
      await handOver(page);
      await page.goBack();
      await screen(page, 'family');
      assert.equal(new URL(page.url()).hash, '#/family');
      assert.equal(await page.textContent('main h1'), 'For the physio');
      for (const hash of ['#/settings', '#/setup']) {
        await page.tap('#door-back');
        await screen(page, 'today');
        await page.evaluate((address) => {
          location.hash = address;
        }, hash);
        await screen(page, 'family');
      }
      const reopened = await openApp(context, { hash: '#/settings' });
      await screen(reopened, 'family');
    }, PHONE);
  });

  it('works by keyboard, focus following each step', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      const focused = async (): Promise<string> => page.evaluate(() => (document.activeElement?.id ?? '') || (document.activeElement?.tagName ?? ''));
      await page.focus('#family-door');
      await page.keyboard.press('Enter');
      await screen(page, 'family');
      assert.equal(await focused(), 'H1');
      await page.keyboard.press('Tab');
      assert.equal(await focused(), 'door-back', 'the way back comes first');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await screen(page, 'settings');
      assert.equal(await focused(), 'H1');
    }, PHONE);
  });
});

describe('the study setup', () => {
  it('knows by itself when it was opened from its icon, and asks only about the lock', async () => {
    await journey(async (context) => {
      await context.addInitScript(() => {
        Reflect.set(navigator, 'standalone', true);
      });
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-012');
      await page.tap('#setup-save');
      assert.equal(await page.getAttribute('#handover-icon', 'aria-checked'), 'true');
      await handOver(page, ['lock']);
    }, PHONE);
  });

  it('says what is wrong beside its field, goes there, and saves nothing', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'Sunita');
      await page.fill('#operation-day', await dayFrom(page, 900));
      await page.tap('#setup-save');
      await page.waitForSelector('#study-code-problem');
      assert.equal(await page.locator('#operation-day-problem').count(), 1);
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'study-code');
      assert.equal(await page.getAttribute('#study-code', 'aria-invalid'), 'true');
      assert.equal(await page.inputValue('#study-code'), 'Sunita', 'what was typed is still there');
      const { profile } = await rootOf(page);
      assert.deepEqual((await stored(context, profile ?? '')).setups, []);
    }, PHONE);
  });

  it('keeps what is being typed when another tab changes something, and Back lets it go', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-0');
      const other = await openApp(context);
      await other.tap('#family-door');
      await other.tap('#door-open');
      await other.tap('label[for="theme-dark"]');
      await page.waitForFunction(() => document.documentElement.dataset['theme'] === 'dark');
      await page.waitForFunction(() => document.querySelector('#study-code') !== null);
      assert.equal(await page.inputValue('#study-code'), 'TKR-0');
      await page.tap('#setup-back');
      await screen(page, 'settings');
      await page.tap('#settings-setup');
      await screen(page, 'setup');
      assert.equal(await page.inputValue('#study-code'), '');
    }, PHONE);
  });

  it('can be changed, and taken away with undo; the door follows', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-012');
      await page.tap('#setup-save');
      await page.tap('#setup-change');
      assert.equal(await page.inputValue('#study-code'), 'TKR-012');
      await page.fill('#study-code', 'TKR-021');
      await page.tap('#setup-back');
      await page.waitForSelector('#study-saved');
      assert.equal(await page.locator('#study-saved .row-value').first().textContent(), 'TKR-012', 'Back leaves the change');
      await page.tap('#setup-change');
      await page.fill('#study-code', 'TKR-021');
      await page.tap('#setup-save');
      await page.waitForFunction(() => document.querySelector('#study-saved .row-value')?.textContent === 'TKR-021');
      await page.tap('#setup-remove');
      await page.waitForSelector('#study-code');
      assert.equal(await page.inputValue('#study-code'), '', 'an empty form');
      await page.tap('#undo');
      await page.waitForSelector('#study-saved');
      assert.equal(await page.locator('#study-saved .row-value').first().textContent(), 'TKR-021');
    }, PHONE);
  });

  it('keeps a tap that is under way when the undo line comes up over it', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-012');
      await page.evaluate(() => {
        // The finger goes down on Change in the moment it appears, before the undo line does.
        const seen = new MutationObserver(() => {
          const change = document.querySelector('#setup-change');
          if (change === null) return;
          seen.disconnect();
          change.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, button: 0 }));
        });
        seen.observe(document.body, { subtree: true, childList: true });
      });
      await page.tap('#setup-save');
      await page.waitForSelector('#setup-change');
      await page.waitForTimeout(500);
      assert.equal(await page.locator('#undo').count(), 0, 'the line waits for the finger');
      const top = await page.evaluate(() => {
        // At the foot of the screen, where the line would lie over it.
        document.querySelector('#setup-change')?.scrollIntoView({ block: 'end' });
        const box = document.querySelector('#setup-change')?.getBoundingClientRect();
        if (box === undefined) return null;
        return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('button')?.id;
      });
      assert.equal(top, 'setup-change', 'nothing covers what is pressed');
      await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { isPrimary: true })));
      await page.waitForSelector('#undo');
    }, PHONE);
  });

  it("shows a newer version's setup as held, and offers no way to write over it", async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await toSetup(page);
      await page.fill('#study-code', 'TKR-012');
      await page.tap('#setup-save');
      await page.waitForSelector('#study-saved');
      const { profile } = await rootOf(page);
      const [setup] = (await stored(context, profile ?? '')).setups;
      const harness = await openHarness(context);
      await makeNewer(harness, profile ?? '', 'records', String(setup?.['id']));
      const later = await openApp(context);
      await toSetup(later);
      assert.match((await later.textContent('.line.caution')) ?? '', /newer version/u);
      for (const id of ['#study-code', '#setup-save', '#setup-change', '#setup-remove']) assert.equal(await later.locator(id).count(), 0, id);
    }, PHONE);
  });
});
