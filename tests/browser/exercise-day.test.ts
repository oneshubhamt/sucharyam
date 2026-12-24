/**
 * A day of exercises (STATUS, package S.2a), in a real browser, on the app as it ships.
 *
 * - A programme runs in each language, in a patient's setup and in the owner's mother's: every answer is recorded whole,
 *   each screen passes the kit's audit, and the day carries on where it was when the app is opened again.
 * - An answer can be taken back at once, and changed or taken back later; a second tap answers nothing, on whichever
 *   screen it lands, and nor does one on a page drawn yesterday.
 * - What was said is shown before it is saved, and stays what was said when more is said meanwhile.
 * - Nobody can be given a programme that nobody has checked, but in a copy for trying out.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import type { BrowserContext, Page } from 'playwright';
import { RULES } from '../../source/core/rules.ts';
import { LANGUAGES, type Language } from '../../source/domain/choices.ts';
import { wordsFor } from '../../source/ui/kit/words/words.ts';
import { audit, listed } from './audit-run.ts';
import type { Step } from './harness.ts';
import { journey, makeNewer, makePerson, openApp, openedEntries, openHarness, run } from './pages.ts';

/** With still pictures: a machine without a graphics chip draws the moving figure so slowly that a journey takes minutes. */
const PHONE = { hasTouch: true, isMobile: true, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } } as const;
/** A Wednesday, when everything of the first level is due. */
const WEDNESDAY = '2026-12-23T04:00:00Z';
const PROGRAMME: Step = { op: 'create', kind: 'programme', content: { plan: { id: 'before-surgery', version: 1 }, level: 1, from: '2026-12-21' } };
const PATIENT: Step = { op: 'create', kind: 'study-setup', content: { code: 'TKR-012', logs: ['weekly-steps'] } };

async function screen(page: Page, name: string): Promise<void> {
  await page.waitForSelector(`main[data-screen="${name}"]`);
}

/** Makes it a copy for trying out: only there can a programme that nobody has checked be shown. */
async function trying(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    // What `npm run trial` writes in the page.
    document.addEventListener('readystatechange', () => {
      const meta = document.createElement('meta');
      meta.name = 'trial';
      document.head.append(meta);
    }, { once: true });
  });
}

/** Someone on the programme, and their phone opened on that Wednesday. */
async function onProgramme(context: BrowserContext, lang: Language, patient: boolean): Promise<{ readonly page: Page; readonly profile: string }> {
  await trying(context);
  const harness = await openHarness(context);
  const profile = await makePerson(harness, { name: 'Maa', lang, presentation: 'simple', theme: 'auto', scale: RULES.simpleScale });
  assert.equal((await run(harness, profile, patient ? [PROGRAMME, PATIENT] : [PROGRAMME])).status, 'written');
  await harness.close();
  const page = await openApp(context, { from: WEDNESDAY });
  await screen(page, 'today');
  return { page, profile };
}

const inOrder = (rows: readonly (readonly unknown[])[]): readonly (readonly unknown[])[] => [...rows].sort((a, b) => String(a[0]).localeCompare(String(b[0])));

/** What is stored of the answers and the pain, without what every entry has. */
async function answers(context: BrowserContext, profile: string): Promise<readonly unknown[]> {
  const harness = await openHarness(context);
  const [sessions, measured] = [await openedEntries(harness, profile, 'session'), await openedEntries(harness, profile, 'measurement')];
  await harness.close();
  return [...inOrder(sessions.map(({ occ, state, did, pain }) => [occ, state, did ?? null, pain ?? null])), ...inOrder(measured.map(({ measure, value, day }) => [measure, value, day]))];
}

/** Waits until exactly this is stored: what was said is on the screen before it is saved. */
async function areStored(context: BrowserContext, profile: string, expected: readonly unknown[]): Promise<void> {
  let found = await answers(context, profile);
  for (const end = Date.now() + 10_000; !isDeepStrictEqual(found, expected) && Date.now() < end; ) found = await answers(context, profile);
  assert.deepEqual(found, expected);
}

/** Holds every save until the word is given, as a slow phone might. */
async function holdSaves(page: Page): Promise<() => Promise<void>> {
  await page.evaluate(() => {
    const word = new Promise((resolve) => {
      document.addEventListener('let-go', resolve, { once: true });
    });
    const { subtle } = crypto;
    const encrypt = subtle.encrypt.bind(subtle);
    subtle.encrypt = async (...given): Promise<ArrayBuffer> => {
      await word;
      return encrypt(...given);
    };
  });
  return async () => page.evaluate(() => {
    document.dispatchEvent(new Event('let-go'));
  });
}

/** Lets the moment pass in which taps are passed over; the page's clock is the test's. */
async function tap(page: Page, selector: string): Promise<void> {
  await page.waitForSelector(selector);
  await page.clock.runFor(RULES.settleSeconds * 1000 + 100);
  await page.tap(selector);
}

/** Presses `pressed`, and says what of the new page could be pressed as soon as `comes` is there: in the page itself, however slow the machine is. */
async function pressableAtOnce(page: Page, pressed: string, comes: string): Promise<readonly string[]> {
  await page.waitForSelector(pressed);
  await page.clock.runFor(RULES.settleSeconds * 1000 + 100);
  return page.evaluate(async ([first, next]) => {
    const has = new Promise<void>((resolve) => {
      new MutationObserver((_, watching) => {
        if (document.querySelector(next) === null) return;
        watching.disconnect();
        resolve();
      }).observe(document.body, { childList: true, subtree: true });
    });
    document.querySelector<HTMLElement>(first)?.click();
    await has;
    return [...document.querySelectorAll('main button, main a')].flatMap((control) => {
      const box = control.getBoundingClientRect();
      const there = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return there !== null && control.contains(there) ? [control.id] : [];
    });
  }, [pressed, comes] as const);
}

async function passes(page: Page, where: string): Promise<void> {
  const findings = await audit(page, RULES.simpleScale);
  assert.deepEqual(findings, [], `${where}:\n${listed(findings)}`);
}

const heading = async (page: Page): Promise<string | null> => page.textContent('main h1');

describe('a day of exercises', () => {
  for (const lang of LANGUAGES) {
    it(`of a patient, from the pain to the last answer: ${lang}`, async () => {
      await journey(async (context) => {
        const words = wordsFor(lang);
        const { page, profile } = await onProgramme(context, lang, true);
        assert.equal(await heading(page), words['simple.pain.ask'], 'the pain comes first');
        await passes(page, 'the pain');
        await tap(page, '#pain-3');

        await page.waitForSelector('#answer-done');
        assert.equal(await page.textContent('.dose'), words['dose.reps']('20'), 'the dose is shown');
        await passes(page, 'an exercise');
        await tap(page, '#answer-done');
        await page.waitForSelector('#said-undo');
        await passes(page, 'what was said');
        await tap(page, '#go-on');
        await tap(page, '#answer-partly');
        await tap(page, '#sets-1');
        await page.waitForSelector('#sets-1[aria-pressed="true"]');
        await passes(page, 'how many sets');
        await tap(page, '#go-on');
        await tap(page, '#answer-not-today');
        await tap(page, '#my-day');
        await screen(page, 'day');
        await page.waitForSelector('#exercise-heel-slide .change');
        assert.deepEqual(await page.locator('.day-list .change').count(), 3);
        await passes(page, 'the whole day');
        await tap(page, '#day-level');
        await screen(page, 'level');
        await passes(page, 'the level');
        await tap(page, '#level-back');
        await tap(page, '#go-on');
        await tap(page, '#answer-done');
        await tap(page, '#go-on');
        await page.waitForFunction((text) => document.querySelector('main h1')?.textContent === text, words['simple.day.finished']);
        await passes(page, 'the day, finished');

        await tap(page, '#finished-steps');
        await tap(page, '#day-steps');
        await passes(page, 'last week’s steps');
        await page.fill('#steps-field', 'many');
        await tap(page, '#steps-save');
        await page.waitForSelector('#steps-field-problem');
        await passes(page, 'last week’s steps, not a number');
        await page.fill('#steps-field', '21,500');
        await tap(page, '#steps-save');
        await page.waitForSelector('#day-steps .row-value');

        await areStored(context, profile, [
          ['ankle-pumps:2026-12-23:any-time', 'done', null, null],
          ['heel-slide:2026-12-23:any-time', 'not-today', null, null],
          ['knee-straightening:2026-12-23:any-time', 'done', null, null],
          ['thigh-squeeze:2026-12-23:any-time', 'partly', { sets: 1 }, null],
          ['pain', 3, '2026-12-23'],
          ['weekly-steps', 21_500, '2026-12-20'],
        ]);
      }, PHONE);
    });

    it(`of the owner's mother, with no numbers and the three faces: ${lang}`, async () => {
      await journey(async (context) => {
        const words = wordsFor(lang);
        const { page, profile } = await onProgramme(context, lang, false);
        await page.waitForSelector('#answer-done');
        assert.equal(await page.locator('.dose').count(), 0, 'no dose');
        await tap(page, '#answer-done');
        await page.waitForSelector('#pain-lot');
        await passes(page, 'the faces');
        await tap(page, '#pain-lot');
        await page.waitForSelector('#bad-pain');
        assert.equal(await page.textContent('#bad-pain h2'), words['simple.pain.read'], 'what to do comes with it');
        await passes(page, 'what to do when the pain is bad');
        await areStored(context, profile, [['ankle-pumps:2026-12-23:any-time', 'done', null, 2]]);
        await tap(page, '#go-on');
        await tap(page, '#answer-partly');
        await page.waitForSelector('#pain-lot');
        assert.equal(await page.locator('.big-answers.sets').count(), 0, 'nor a number of sets asked for');
      }, PHONE);
    });
  }

  it('goes on where it was when the app is opened again, and is a new day the next morning', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      await tap(page, '#pain-0');
      await page.waitForSelector('#answer-done');
      const first = await heading(page);
      await tap(page, '#answer-done');
      await page.waitForSelector('#said-undo');
      await tap(page, '#go-on');
      await page.waitForSelector('#answer-done');
      const second = await heading(page);
      assert.notEqual(second, first);
      await areStored(context, profile, [['ankle-pumps:2026-12-23:any-time', 'done', null, null], ['pain', 0, '2026-12-23']]);
      await page.close();
      const again = await openApp(context, { from: '2026-12-23T12:00:00Z' });
      await again.waitForSelector('#answer-done');
      assert.equal(await heading(again), second);
      await again.close();
      const tomorrow = await openApp(context, { from: '2026-12-24T04:00:00Z' });
      await tomorrow.waitForSelector('#pain-0');
    }, PHONE);
  });
});

describe('an answer', () => {
  it('is taken back at once, or changed and taken back later from the day', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', false);
      await tap(page, '#answer-not-today');
      await tap(page, '#said-undo');
      await page.waitForSelector('#answer-done');
      await areStored(context, profile, []);
      await tap(page, '#answer-done');
      await tap(page, '#my-day');
      await tap(page, '#exercise-ankle-pumps');
      await page.waitForSelector('#change-done[aria-pressed="true"]');
      await passes(page, 'changing an answer');
      await tap(page, '#change-not-today');
      await page.waitForSelector('#exercise-ankle-pumps .mark.not-today');
      await tap(page, '#exercise-ankle-pumps');
      await tap(page, '#change-open');
      await page.waitForSelector('#exercise-ankle-pumps .mark.next');
      await areStored(context, profile, []);
    }, PHONE);
  });

  it('is not given by the second tap of a double tap', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      assert.deepEqual(await pressableAtOnce(page, '#pain-8', '#bad-pain'), []);
      assert.deepEqual(await pressableAtOnce(page, '#go-on', '#answer-done'), []);
      await areStored(context, profile, [['pain', 8, '2026-12-23']]);
    }, PHONE);
  });

  it('is not given by a double tap on the way to its exercise', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', false);
      await tap(page, '#my-day');
      await screen(page, 'day');
      assert.deepEqual(await pressableAtOnce(page, '#go-on', '#answer-done'), []);
      await tap(page, '#answer-done');
      await areStored(context, profile, [['ankle-pumps:2026-12-23:any-time', 'done', null, null]]);
    }, PHONE);
  });

  it('is shown at once while the phone is slow to save it, and so is what is said next', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      await page.waitForSelector('#pain-3');
      const letGo = await holdSaves(page);
      await tap(page, '#pain-3');
      await tap(page, '#answer-done');
      await tap(page, '#go-on');
      await tap(page, '#answer-partly');
      await tap(page, '#sets-1');
      await page.waitForSelector('#sets-1[aria-pressed="true"]');
      await tap(page, '#go-on');
      await page.waitForSelector('#answer-done');
      const next = await heading(page);
      await letGo();
      await areStored(context, profile, [
        ['ankle-pumps:2026-12-23:any-time', 'done', null, null],
        ['thigh-squeeze:2026-12-23:any-time', 'partly', { sets: 1 }, null],
        ['pain', 3, '2026-12-23'],
      ]);
      assert.equal(await heading(page), next, 'nothing changed under the finger');
    }, PHONE);
  });

  it('is not written down for yesterday on a page left open overnight, its figure moving', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      await tap(page, '#pain-skip');
      await page.waitForSelector('.figure-player canvas');
      await page.clock.runFor(RULES.settleSeconds * 1000 + 100);
      // The clock has moved on, and no timer has run yet.
      await page.clock.setSystemTime('2026-12-24T05:00:00Z');
      await page.tap('#answer-done');
      await page.waitForSelector('#pain-0');
      await areStored(context, profile, []);
    }, { ...PHONE, reducedMotion: 'no-preference' });
  });
});

describe('when it matters most', () => {
  it('the message for bad pain comes whole, before anything else, until it is read; and again if the pain is said anew', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      await tap(page, '#pain-9');
      await page.waitForSelector('#bad-pain');
      await areStored(context, profile, [['pain', 9, '2026-12-23']]);
      await page.close();
      const again = await openApp(context, { from: '2026-12-23T12:00:00Z' });
      await again.waitForSelector('#bad-pain');
      await tap(again, '#go-on');
      await tap(again, '#my-day');
      await tap(again, '#day-pain');
      await tap(again, '#pain-2');
      await again.waitForSelector('#day-pain');
      assert.equal(await again.locator('#bad-pain').count(), 0);
      await tap(again, '#day-pain');
      await tap(again, '#pain-8');
      await tap(again, '#go-on');
      await again.waitForSelector('main[data-screen="today"] #bad-pain');
    }, PHONE);
  });

  it('nothing is asked for while the setup, with its operation day, cannot be read', async () => {
    await journey(async (context) => {
      const { page, profile } = await onProgramme(context, 'en', true);
      await page.close();
      const harness = await openHarness(context);
      const [setup] = await openedEntries(harness, profile, 'study-setup');
      await makeNewer(harness, profile, 'records', String(setup?.['id']));
      await harness.close();
      const again = await openApp(context, { from: WEDNESDAY });
      await again.waitForSelector('main[data-screen="today"] .caution');
      assert.equal(await again.locator('main button').count(), 0);
    }, PHONE);
  });
});

/** From the day through the door to the setup of a new person. */
async function toSetup(context: BrowserContext): Promise<Page> {
  const page = await openApp(context);
  await page.tap('#first-run-en');
  await page.tap('#first-run-simple');
  await screen(page, 'today');
  await page.tap('#family-door');
  await page.tap('#door-open');
  await page.tap('#settings-setup');
  await screen(page, 'setup');
  return page;
}

describe('giving a programme', () => {
  it('is refused while nobody has checked its exercises', async () => {
    await journey(async (context) => {
      const page = await toSetup(context);
      assert.equal(await page.textContent('#programme p'), wordsFor('en')['setup.programme.none']);
      assert.equal(await page.locator('#programme button').count(), 0);
    }, PHONE);
  });

  it('can be tried in a copy for trying out, moved on a level, and taken away; every screen of it says so', async () => {
    await journey(async (context) => {
      await trying(context);
      const page = await toSetup(context);
      await page.tap('#give-before-surgery');
      await page.waitForSelector('#level-more');
      await passes(page, 'a programme, given');
      assert.equal(await page.isDisabled('#supervised'), true, 'nothing is answered yet');
      await page.tap('#level-more');
      await page.waitForFunction(() => document.querySelector('#level-value')?.textContent === '2');
      await page.tap('#undo');
      await page.waitForFunction(() => document.querySelector('#level-value')?.textContent === '1');
      await page.evaluate(() => {
        location.hash = '#/today';
      });
      await page.waitForSelector('#answer-done');
      assert.equal(await page.textContent('.trial'), wordsFor('en')['day.trial']);
      await page.tap('#answer-done');
      await page.waitForSelector('#said-undo');
      await page.goBack();
      await page.tap('#door-open');
      await page.tap('#settings-setup');
      await page.tap('#supervised');
      await page.waitForSelector('#supervised[aria-checked="true"]');
      await page.tap('#programme-remove');
      await page.waitForSelector('#give-before-surgery');
    }, PHONE);
  });
});
