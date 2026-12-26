/**
 * The files and the reminders (STATUS, package S.2b), in a real browser, on the app as it ships.
 *
 * - Everything about a person is saved in one file, and comes back whole on an empty phone; put back on the same phone,
 *   what was there is kept and can be gone back to, and the app's other tabs follow.
 * - A patient's phone makes the study's file, and the reader, one page opened from a folder, opens it with the
 *   researcher's key, shows the same check number and gives a spreadsheet.
 * - The line that the browser may clear the data leads to the file; where the data is gone, a saved copy brings it back.
 * - The reminders come from an address as a calendar's file, or as a link for Google's calendar, and name only the app.
 * - The study's copy says SwasthOS on every screen, and offers no saved copies.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import type { BrowserContext, Page } from 'playwright';
import { dayOf } from '../../source/core/day.ts';
import { RULES } from '../../source/core/rules.ts';
import { LANGUAGES, type Language } from '../../source/domain/choices.ts';
import { timeZoneOf } from '../../source/domain/time.ts';
import { wordsFor } from '../../source/ui/kit/words/words.ts';
import { buildReader } from '../../tools/build-reader.ts';
import { makeScratchDir } from '../../tools/repo.ts';
import { chromiumOnly, keptForOffline } from './engine.ts';
import type { Step } from './harness.ts';
import { counter, journey, makePerson, openApp, openHarness, rootOf, run } from './pages.ts';
import { firstRun, passes, PHONE, screen, throughDoor } from './phone.ts';
import { serveSite } from './site.ts';

const scratch = makeScratchDir('files-test');
const study = await serveSite('study-journeys', 'study');
after(async () => {
  await study.close();
  fs.rmSync(scratch, { recursive: true, force: true });
});

const STILL = { ...PHONE, reducedMotion: 'reduce' } as const;
const PLAN = { id: 'before-surgery', version: 1 };
/** The app's own day, which runs until 04:00: by the calendar's, these fail each night from midnight on. */
const TODAY = Temporal.PlainDate.from(dayOf(Temporal.Now.instant(), timeZoneOf('Asia/Kolkata')));
const daysAgo = (days: number): string => TODAY.subtract({ days }).toString();
const session = (day: string, item: string, exercise: string, state: string): Step => ({
  op: 'create',
  kind: 'session',
  content: { day, at: `${day}T05:30:00.000Z`, occ: `${item}:${day}:any-time`, state, plan: PLAN, exercise: { id: exercise, version: 1 } },
});
const PROGRAMME: Step = { op: 'create', kind: 'programme', content: { plan: PLAN, level: 1, from: daysAgo(9) } };
const ANSWERS: readonly Step[] = [session(daysAgo(3), 'heel-slide', 'heel-slide', 'done'), session(daysAgo(2), 'balance', 'weight-shift', 'not-today')];

/** Presses the button that hands a file over, and keeps what the browser saved. */
async function handedOver(page: Page, button: string): Promise<{ readonly name: string; readonly file: string }> {
  const saving = page.waitForEvent('download');
  await page.click(button);
  const saved = await saving;
  const name = saved.suggestedFilename();
  const file = path.join(scratch, `${String(fs.readdirSync(scratch).length)}-${name}`);
  await saved.saveAs(file);
  return { name, file };
}

/** Makes the saved copy on its screen, and gives it with the code shown to write down. */
async function savedCopy(page: Page): Promise<{ readonly name: string; readonly file: string; readonly code: string }> {
  await page.tap('#file-make');
  await page.waitForSelector('#file-send');
  const code = ((await page.textContent('#copy-code-shown')) ?? '').trim();
  assert.match(code, /^(?:\d{4} ){4}\d{4}$/u);
  return { ...(await handedOver(page, '#file-send')), code };
}

/** Chooses a saved copy and opens it with its code, up to the last step. */
async function openCopy(page: Page, { file, code }: { readonly file: string; readonly code: string }): Promise<void> {
  await page.setInputFiles('#copy-file', file);
  await page.waitForSelector('#copy-code');
  await page.fill('#copy-code', code);
  await page.tap('#copy-open');
  await page.waitForSelector('#copy-put');
}

/** Puts it back: the page starts again as that person. */
async function putBack(page: Page): Promise<void> {
  const again = page.waitForEvent('load');
  await page.tap('#copy-put');
  await again;
  await page.waitForFunction(() => document.documentElement.dataset['start'] === 'ready');
}

async function countsOf(context: BrowserContext, profile: string): Promise<Readonly<Record<string, number>>> {
  const harness = await openHarness(context);
  const counts = await harness.evaluate(async (id) => window.harness.counts(id), profile);
  await harness.close();
  return counts;
}

const profileOn = async (page: Page): Promise<string> => {
  const { profile } = await rootOf(page);
  assert.ok(profile !== null);
  return profile;
};

describe('a saved copy', () => {
  for (const lang of LANGUAGES) {
    it(`is made, shown with its code, and brings everything back on an empty phone: ${lang}`, async () => {
      const words = wordsFor(lang);
      let copy = { file: '', code: '' };
      let had: Readonly<Record<string, number>> = {};
      await journey(async (context) => {
        const page = await firstRun(context, lang);
        const harness = await openHarness(context);
        await run(harness, await profileOn(page), [PROGRAMME, ...ANSWERS, { op: 'theme', theme: 'dark' }]);
        await harness.close();
        await throughDoor(page, 'files');
        assert.equal(await page.textContent('main h1'), words['files.copy']);
        await passes(page, 'before anything is made');
        const made = await savedCopy(page);
        assert.match(made.name, /^Sucharyam-\d{4}-\d{2}-\d{2}\.txt$/u);
        await passes(page, 'the file made, and its code');
        copy = made;
        had = await countsOf(context, await profileOn(page));
        assert.equal(had['copy-code'], 1);
      }, PHONE);
      await journey(async (context) => {
        const page = await openApp(context);
        await page.tap(`#first-run-${lang}`);
        await page.tap('#first-run-copy');
        await screen(page, 'bring-back');
        await passes(page, 'bringing back, at the first run', RULES.textScaleMin);
        await page.setInputFiles('#copy-file', copy.file);
        await page.fill('#copy-code', '1234');
        await page.tap('#copy-open');
        await page.waitForSelector('#copy-code-problem');
        assert.match((await page.textContent('#copy-code-problem')) ?? '', new RegExp(words['copy.enter.wrong'], 'u'));
        await passes(page, 'a code too short', RULES.textScaleMin);
        await page.fill('#copy-code', copy.code.replace(/\d/u, (digit) => String((Number(digit) + 1) % 10)));
        await page.tap('#copy-open');
        await page.waitForFunction((says) => document.querySelector('#copy-code-problem')?.textContent.includes(says) === true, words['copy.not-opened']);
        await openCopy(page, copy);
        await passes(page, 'what was found', RULES.textScaleMin);
        await putBack(page);
        await screen(page, 'today');
        const root = await rootOf(page);
        assert.deepEqual([root.lang, root.theme, root.presentation], [lang, 'dark', 'simple']);
        assert.deepEqual(await countsOf(context, await profileOn(page)), had, 'every entry is there');
      }, PHONE);
    });
  }

  it('takes the place of what is there, which can be gone back to; another tab follows', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      const first = await profileOn(page);
      await throughDoor(page, 'files');
      const copy = await savedCopy(page);
      const harness = await openHarness(context);
      await run(harness, first, ANSWERS);
      const other = await openApp(context);
      const otherStarts = other.waitForEvent('load');
      await openCopy(page, copy);
      await putBack(page);
      await otherStarts;
      const restored = await profileOn(page);
      assert.notEqual(restored, first);
      await other.waitForFunction((id) => document.documentElement.dataset['profileScope'] === id, restored);
      assert.equal((await countsOf(context, restored))['session'], undefined, 'the copy is from before the answers');

      await throughDoor(page, 'files');
      await page.waitForSelector('#copy-kept');
      await passes(page, 'what was here before');
      const again = page.waitForEvent('load');
      await page.tap('#copy-kept .button');
      await again;
      await page.waitForFunction((id) => document.documentElement.dataset['profileScope'] === id, first);
      assert.equal((await countsOf(context, first))['session'], 2, 'nothing of it was lost');
    }, PHONE);
  });

  it('is refused, in plain words, when it is damaged, newer or another file, and nothing changes', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'files');
      const { file } = await savedCopy(page);
      const text = fs.readFileSync(file, 'utf8');
      const harness = await openHarness(context);
      const profile = await profileOn(page);
      const before = await counter(harness, profile);
      for (const [name, content, says] of [
        ['cut.txt', text.slice(0, 400), 'copy.damaged'],
        ['changed.txt', text.replace(/"salt":"../u, '"salt":"AA'), 'copy.damaged'],
        ['newer.txt', text.replace('"v":1', '"v":2'), 'copy.newer'],
        ['letter.txt', 'Dear all', 'copy.other'],
      ] as const) {
        const given = path.join(scratch, name);
        fs.writeFileSync(given, content);
        await page.setInputFiles('#copy-file', given);
        await page.waitForFunction((line) => [...document.querySelectorAll('#bring-back .line')].some((one) => one.textContent === line), wordsFor('en')[says]);
      }
      assert.equal(await counter(harness, profile), before);
      assert.equal(await profileOn(page), profile);
    }, PHONE);
  });

  it('keeps a code half typed when another tab changes something', async () => {
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'files');
      const { file } = await savedCopy(page);
      await page.setInputFiles('#copy-file', file);
      await page.fill('#copy-code', '1234 5678');
      const harness = await openHarness(context);
      await run(harness, await profileOn(page), [{ op: 'theme', theme: 'dark' }]);
      await page.waitForFunction(() => document.documentElement.dataset['theme'] === 'dark');
      assert.equal(await page.inputValue('#copy-code'), '1234 5678');
    }, PHONE);
  });

  it('is offered by the line that says the browser may clear the data, and by the share sheet where a phone has one', async () => {
    await journey(async (context) => {
      await context.addInitScript(() => {
        Reflect.set(navigator, 'canShare', () => true);
        Reflect.set(navigator, 'share', async ({ files }: { readonly files: readonly File[] }) => {
          document.documentElement.dataset['shared'] = files.map(({ name, type }) => `${name} ${type}`).join();
          return Promise.resolve();
        });
      });
      const page = await firstRun(context, 'en');
      await page.tap('#family-door');
      await page.tap('#door-open');
      await page.tap('label[for="theme-dark"]');
      await page.tap('#keep-safe');
      await screen(page, 'files');
      assert.equal(await page.locator('#keep-safe').count(), 0, 'where it leads, the line only says so');
      await page.tap('#file-make');
      await page.tap('#file-send');
      await page.waitForFunction(() => document.documentElement.dataset['shared'] !== undefined);
      assert.match((await page.getAttribute('html', 'data-shared')) ?? '', /^Sucharyam-[\d-]+\.txt text\/plain$/u);
    }, PHONE);
  });

  it('brings everything back where the browser removed the data; and a fresh start is a start', async () => {
    let copy = { file: '', code: '' };
    await journey(async (context) => {
      const page = await firstRun(context, 'en');
      await throughDoor(page, 'files');
      copy = await savedCopy(page);
    }, PHONE);
    for (const way of ['copy', 'again'] as const) {
      await journey(async (context) => {
        const harness = await openHarness(context);
        const lost = await makePerson(harness, { name: 'Maa', lang: 'en', presentation: 'simple', theme: 'auto', scale: 1 });
        await harness.evaluate(async (id) => window.harness.removeDatabase(id), lost);
        const page = await openApp(context);
        assert.equal((await rootOf(page)).start, 'cleared');
        if (way === 'copy') {
          await openCopy(page, copy);
          await putBack(page);
        } else {
          await page.tap('#start-again');
          await page.tap('#first-run-en');
          await page.tap('#first-run-simple');
          await screen(page, 'today');
          await page.reload();
          await screen(page, 'today');
        }
        assert.notEqual(await profileOn(page), lost);
      }, PHONE);
    }
  });
});

/** A patient's phone, set up and with some answers. */
async function patient(context: BrowserContext, lang: Language, origin: string): Promise<Page> {
  const page = await firstRun(context, lang, { origin });
  await throughDoor(page, 'setup');
  await page.fill('#study-code', 'TKR-012');
  await page.tap('#setup-save');
  await page.waitForSelector('#study-saved');
  return page;
}

describe("the study's file", () => {
  it('goes from a patient’s phone to the spreadsheet: the same check number, and every answer', { skip: chromiumOnly('the reader is for the researcher’s computer') }, async () => {
    const reader = await buildReader({ outDir: path.join(scratch, 'reader') });
    let given = { name: '', file: '' };
    let check = '';
    await journey(async (context) => {
      const page = await patient(context, 'en', study.origin);
      await page.tap('#give-before-surgery');
      await page.waitForSelector('#programme-remove');
      const harness = await openHarness(context, study.origin);
      const pain: Step = { op: 'create', kind: 'measurement', content: { day: daysAgo(2), at: `${daysAgo(2)}T05:30:00.000Z`, measure: 'pain', value: 4, how: 'entered' } };
      assert.equal((await run(harness, await profileOn(page), [...ANSWERS, pain])).status, 'written');
      await harness.close();
      // The line that the browser may clear the data leads to the study's file here.
      await page.tap('#keep-safe');
      await screen(page, 'files');
      assert.equal(await page.textContent('main h1'), wordsFor('en')['files.study']);
      assert.equal(await page.locator('#copy-save').count() + (await page.locator('#copy-bring').count()), 0, 'a patient gets no saved copy');
      await page.tap('#file-make');
      await page.waitForSelector('#check-number');
      check = ((await page.textContent('#check-number')) ?? '').trim();
      assert.match(check, /^\d{4} \d{4}$/u);
      await passes(page, 'the file made');
      given = await handedOver(page, '#file-send');
      assert.match(given.name, new RegExp(`^SwasthOS-\\d{4}-\\d{2}-\\d{2}-${check.replace(' ', '')}\\.txt$`, 'u'));
    }, STILL);
    await journey(async (context) => {
      const page = await context.newPage();
      const asked: string[] = [];
      page.on('request', (request) => asked.push(request.url()));
      await page.goto(`file://${reader.file}`);
      const keyFile = path.join(scratch, 'key.txt');
      fs.writeFileSync(keyFile, study.key.file.text);
      await page.setInputFiles('#key-choose-file', keyFile);
      await page.fill('#key-code', study.key.code);
      await page.click('#key-open');
      await page.setInputFiles('#files-choose-file', [given.file, keyFile]);
      await page.waitForSelector('#table-save');
      const shown = (await page.textContent('#files')) ?? '';
      assert.ok(shown.includes(`TKR-012: check number ${check}`), shown);
      assert.match(shown, /key\.txt: This is not a study file/u);
      const table = fs.readFileSync((await handedOver(page, '#table-save')).file, 'utf8');
      const [head = '', ...rows] = table.replace('\uFEFF', '').trimEnd().split('\r\n');
      const columns = head.slice(1, -1).split('","');
      const shownAs = rows.map((cells) => cells.split(','));
      const column = (name: string): readonly (string | undefined)[] => shownAs.map((cells) => cells[columns.indexOf(name)]);
      assert.deepEqual(column('Study code'), ['"TKR-012"', '"TKR-012"', '"TKR-012"']);
      assert.deepEqual(column('Check number'), [`"${check}"`, `"${check}"`, `"${check}"`]);
      assert.deepEqual(column('Day'), [daysAgo(3), daysAgo(2), daysAgo(2)].map((day) => `"${day}"`));
      assert.deepEqual(column('Answer'), ['"done"', '"not-today"', '']);
      assert.deepEqual(column('Component'), ['"mobility"', '"balance"', '']);
      assert.deepEqual(column('Sets done'), ['2', '0', '']);
      assert.deepEqual(column('Value'), ['', '', '4']);
      assert.deepEqual(asked, [`file://${reader.file}`], 'it reaches nothing');
    });
  });

  it('makes a new key in the reader, which opens there', { skip: chromiumOnly('the reader is for the researcher’s computer') }, async () => {
    const reader = await buildReader({ outDir: path.join(scratch, 'reader-new') });
    await journey(async (context) => {
      const page = await context.newPage();
      await page.goto(`file://${reader.file}`);
      await page.click('#key-new');
      const code = (await page.textContent('#new-key-code')) ?? '';
      assert.equal(await page.locator('#new-key-public').count(), 0, 'not before the key is saved');
      const { name, file } = await handedOver(page, '#new-key-save');
      assert.match((await page.textContent('#new-key-public')) ?? '', /^B[A-Za-z0-9+/]{86}=$/u);
      assert.match(name, /^SwasthOS-key-[0-9a-f]{16}\.txt$/u);
      await page.reload();
      await page.setInputFiles('#key-choose-file', file);
      await page.fill('#key-code', code);
      await page.click('#key-open');
      await page.waitForSelector('#files-choose');
    });
  });
});

describe("the study's copy of the app", () => {
  it('is SwasthOS on every screen, in every language, and offers no saved copies', async () => {
    for (const lang of LANGUAGES) {
      await journey(async (context) => {
        const page = await openApp(context, { origin: study.origin });
        const said: string[] = [];
        const look = async (): Promise<void> => {
          said.push(`${await page.title()} ${(await page.textContent('body')) ?? ''}`);
        };
        await look();
        await page.tap(`#first-run-${lang}`);
        // Nobody is asked who it is for: it is for patients.
        await screen(page, 'today');
        await look();
        assert.equal(await page.textContent('#family-door'), wordsFor(lang)['simple.study-door']);
        await page.tap('#family-door');
        await page.tap('#door-open');
        await screen(page, 'settings');
        assert.equal(await page.locator('#settings-files').count(), 0, 'nothing to save until it is set up for the study');
        assert.equal(await page.locator('input[name="presentation"]').count(), 0);
        await look();
        await page.tap('#settings-setup');
        await screen(page, 'setup');
        await look();
        await page.fill('#study-code', 'TKR-012');
        await page.tap('#setup-save');
        await page.waitForSelector('#study-saved');
        assert.ok(said[0]?.includes('SwasthOS') === true);
        for (const each of said) assert.ok(!each.includes('Sucharyam'), each);
      }, PHONE);
    }
  });
});

describe('reminders', () => {
  it('come from an address as a calendar’s file, are noted as given, and are to be changed when the time does', async () => {
    await journey(async (context) => {
      const page = await patient(context, 'en', study.origin);
      await page.tap('#give-before-surgery');
      await page.waitForSelector('#reminder-any-time');
      await keptForOffline(page);
      // Drawn again, now that the worker which answers is in charge.
      await page.tap('#setup-back');
      await page.tap('#settings-setup');
      await page.waitForSelector('a#reminder-add');
      await passes(page, 'the reminders');
      assert.equal(await page.inputValue('#reminder-any-time'), '10:00');
      await page.fill('#reminder-any-time', '09:15');
      const href = (await page.getAttribute('#reminder-add', 'href')) ?? '';
      const answer = await page.evaluate(async (address) => {
        const response = await fetch(address);
        return { type: response.headers.get('content-type'), text: await response.text() };
      }, href);
      assert.match(answer.type ?? '', /^text\/calendar/u);
      assert.match(answer.text, /DTSTART:\d{8}T091500\r\n/u);
      assert.match(answer.text, /SUMMARY:SwasthOS\r\n/u);
      // A calendar's file is handed to the phone; the page stays.
      await page.evaluate(() => {
        document.querySelector('#reminder-add')?.addEventListener('click', (event) => {
          event.preventDefault();
        });
      });
      await page.tap('#reminder-add');
      const says = async (key: 'reminders.given' | 'reminders.changed'): Promise<void> => {
        await page.waitForFunction((line) => document.querySelector('#reminders .line')?.textContent === line, wordsFor('en')[key]);
      };
      await says('reminders.given');
      await page.fill('#reminder-any-time', '17:00');
      await says('reminders.changed');
    }, STILL);
  });

  it('are a link for Google’s calendar on an Android phone, and end the day before the operation', async () => {
    await journey(async (context) => {
      const page = await patient(context, 'en', study.origin);
      await page.tap('#setup-change');
      await page.fill('#operation-day', TODAY.add({ days: 21 }).toString());
      await page.tap('#setup-save');
      await page.waitForSelector('#study-saved');
      await page.tap('#give-before-surgery');
      const link = page.locator('a#reminder-add-any-time');
      const address = new URL((await link.getAttribute('href')) ?? '');
      assert.equal(address.host, 'calendar.google.com');
      assert.equal(address.searchParams.get('text'), 'SwasthOS');
      assert.equal(address.searchParams.get('recur'), 'RRULE:FREQ=DAILY;COUNT=21');
      await passes(page, 'the reminders on Android');
    }, { ...STILL, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' });
  });
});

