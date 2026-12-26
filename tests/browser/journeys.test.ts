/**
 * Journeys in a real browser (BUILD §3; STATUS, package 1.2): the app built as it ships, and the real
 * data layer, in Chromium, with its own IndexedDB, Web Locks and BroadcastChannel.
 *
 * - A write is whole or not at all.
 * - Newer-format data is left untouched.
 * - The page opens light or dark as chosen, before the app has loaded, and that word is never the truth.
 * - Undo restores.
 * - Nothing looks saved that is not, and nobody is hidden.
 * - Two tabs share one person's data without losing a save.
 * - Where Temporal is missing, the fallback is fetched, and only there.
 *
 * Each journey has a browser context of its own, so starts with empty storage. Any error in a page fails it.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Page } from 'playwright';
import { DATABASES } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import type { ProfileId } from '../../source/domain/profile-id.ts';
import { decodeStorageHealth } from '../../source/domain/storage-health.ts';
import { DARK, LIGHT } from '../../source/ui/kit/tokens.ts';
import type { NewPerson, Notes, Outcome, Step } from './harness.ts';
import {
  counter,
  journey,
  makeNewer,
  makePerson as makePersonAs,
  notes,
  openApp,
  openHarness,
  readHealth,
  readStartupTheme,
  rootOf,
  run,
  site,
  snapshot,
  writeStartupTheme,
} from './pages.ts';

const MAA: NewPerson = { name: 'Maa', lang: 'hi', presentation: 'simple', theme: 'dark', scale: 1.375 };

async function makePerson(page: Page, person: NewPerson = MAA): Promise<ProfileId> {
  return makePersonAs(page, person);
}

function texts(listed: Notes): string[] {
  return listed.entries.map((entry) => entry.text).sort((a, b) => a.localeCompare(b));
}

/** One entry's own text in a snapshot, from its id to the end of what is sealed. */
function entryText(whole: string, id: string): string {
  const from = whole.indexOf(`{\\"id\\":\\"${id}\\"`);
  assert.notEqual(from, -1, id);
  return whole.slice(from, whole.indexOf('}', from));
}

// ── A write is whole or not at all ────────────────────────────────────────────────────────────

describe('a write in the browser', () => {
  it('commits every change of a command together, and counts the batch once', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      const first = await counter(page, profile);
      const outcome = await run(page, profile, [
        { op: 'add', text: 'one' },
        { op: 'add', text: 'two' },
        { op: 'theme', theme: 'light' },
      ]);
      assert.deepEqual(outcome, { status: 'written', changes: 3, counter: first + 1 });
      assert.deepEqual(texts(await notes(page, profile)), ['one', 'two']);
      assert.equal(await counter(page, profile), first + 1);
    });
  });

  it('leaves nothing written when a command fails part-way, however it fails', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      await run(page, profile, [{ op: 'add', text: 'already there' }]);
      const before = await snapshot(page, profile);
      const health = await readHealth(page);
      const failures: readonly (readonly [readonly Step[], Outcome])[] = [
        [[{ op: 'add', text: 'one' }, { op: 'theme', theme: 'light' }, { op: 'throw' }], { status: 'failed', name: 'Error' }],
        [[{ op: 'add', text: 'one' }, { op: 'add', text: '' }], { status: 'refused', reason: 'invalid' }],
        [[{ op: 'add', text: 'one' }, { op: 'wait' }, { op: 'theme', theme: 'light' }, { op: 'throw' }], { status: 'failed', name: 'Error' }],
      ];
      for (const [steps, expected] of failures) {
        assert.deepEqual(await run(page, profile, steps), expected);
        assert.equal(await snapshot(page, profile), before, `${JSON.stringify(steps)} left nothing`);
        assert.equal(await readHealth(page), health, 'no good write is noted');
      }
      assert.deepEqual(texts(await notes(page, profile)), ['already there']);
    });
  });

  it('waits for a command that waits on something else, and writes it whole', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      const first = await counter(page, profile);
      const outcome = await run(page, profile, [{ op: 'add', text: 'one' }, { op: 'wait' }, { op: 'add', text: 'two' }]);
      assert.deepEqual(outcome, { status: 'written', changes: 2, counter: first + 1 });
      assert.deepEqual(texts(await notes(page, profile)), ['one', 'two']);
    });
  });

  it('never overwrites newer work from another tab: a stale copy is refused and changes nothing', async () => {
    await journey(async (context) => {
      const one = await openHarness(context);
      const profile = await makePerson(one);
      await run(one, profile, [{ op: 'add', text: 'first' }]);
      const [note] = (await notes(one, profile)).entries;
      assert.ok(note !== undefined);
      const seen = await one.evaluate(async (input) => window.harness.seen(input.profile, input.id), { profile, id: note.id });

      const two = await openHarness(context);
      assert.equal((await run(two, profile, [{ op: 'replace', seen, text: 'edited in the other tab' }])).status, 'written');
      const before = await snapshot(one, profile);
      assert.deepEqual(await run(one, profile, [{ op: 'replace', seen, text: 'from an old copy' }]), { status: 'refused', reason: 'stale' });
      assert.equal(await snapshot(one, profile), before);
      assert.deepEqual(texts(await notes(one, profile)), ['edited in the other tab']);
    });
  });
});

// ── Two tabs ──────────────────────────────────────────────────────────────────────────────────

describe('two tabs', () => {
  it('take turns: every save from both lands, each batch counted once', async () => {
    await journey(async (context) => {
      const one = await openHarness(context);
      const profile = await makePerson(one);
      const two = await openHarness(context);
      const start = await counter(one, profile);
      const each = 12;
      const outcomes = (
        await Promise.all([
          one.evaluate(async (input) => window.harness.addMany(input.profile, 'one', input.each), { profile, each }),
          two.evaluate(async (input) => window.harness.addMany(input.profile, 'two', input.each), { profile, each }),
        ])
      ).flat();
      const counters = outcomes.map((outcome) => (outcome.status === 'written' ? outcome.counter : null));
      const expected = Array.from({ length: 2 * each }, (_unused, at) => start + 1 + at);
      assert.deepEqual(
        [...counters].sort((a, b) => (a ?? 0) - (b ?? 0)),
        expected,
        'each save has a counter of its own, none lost and none repeated',
      );
      assert.equal((await notes(two, profile)).entries.length, 2 * each);
      assert.equal(await counter(two, profile), start + 2 * each);
      const health = decodeStorageHealth(await readHealth(two));
      assert.ok(health.status === 'read');
      assert.equal(health.value.profiles[profile]?.counter, start + 2 * each, 'the last good write noted is the last one made');
    });
  });

  it("follow each other: the app shows a setting changed in another tab, and so will the next page to open", async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness, { ...MAA, theme: 'light' });
      const app = await openApp(context);
      assert.equal((await rootOf(app)).theme, 'light');
      assert.equal((await run(harness, profile, [{ op: 'theme', theme: 'dark' }])).status, 'written');
      await app.waitForFunction(() => document.documentElement.dataset['theme'] === 'dark');
      assert.equal(await readStartupTheme(app), 'dark');
    });
  });
});

// ── Newer-format data is left untouched ───────────────────────────────────────────────────────

describe('newer-format data', () => {
  it('a note in a newer format is held: not listed, refused when read, and kept exactly as it was', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      await run(page, profile, [{ op: 'add', text: 'from a newer version' }]);
      const id = (await notes(page, profile)).entries[0]?.id;
      assert.ok(id !== undefined);
      await makeNewer(page, profile, 'records', id);
      const held = entryText(await snapshot(page, profile, ['records']), id);

      assert.deepEqual(await notes(page, profile), { entries: [], held: 1 });
      assert.deepEqual(await run(page, profile, [{ op: 'get', id }]), { status: 'refused', reason: 'held' });
      assert.equal((await run(page, profile, [{ op: 'add', text: 'beside it' }])).status, 'written');
      assert.equal(entryText(await snapshot(page, profile, ['records']), id), held, 'the held note is stored exactly as it was');
    });
  });

  it('a database a newer version laid out is opened read-only, and nothing is written to it', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      const layout = await page.evaluate(async (id) => window.harness.raiseLayout(id), profile);
      assert.equal(layout, FORMAT_LEDGER.layouts.person.current + 1);
      const before = await snapshot(page, profile);
      const tried = await page.evaluate(async (input) => window.harness.runFresh(input.profile, input.steps), {
        profile,
        steps: [{ op: 'add', text: 'not here' }] satisfies Step[],
      });
      assert.deepEqual(tried, { opening: 'read-only', outcome: { status: 'refused', reason: 'read-only' } });
      assert.equal(await snapshot(page, profile), before);
    });
  });

  it('the app starts on settings in a newer format without guessing, and leaves them alone', async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness);
      await makeNewer(harness, profile, 'settings', 'theme');
      const settings = await snapshot(harness, profile, ['settings']);

      const app = await openApp(context);
      const root = await rootOf(app);
      assert.equal(root.start, 'ready');
      assert.equal(root.profile, profile, "the device's database names the person");
      assert.equal(await snapshot(harness, profile, ['settings']), settings);
    });
  });
});

// ── Light or dark, before the app has loaded ──────────────────────────────────────────────────

describe('the word for light or dark', () => {
  it('colours the page before the app has loaded, against what the device says', async () => {
    for (const [colorScheme, theme, background] of [['light', 'dark', DARK.canvas], ['dark', 'light', LIGHT.canvas]] as const) {
      await journey(
        async (context) => {
          await makePerson(await openHarness(context), { ...MAA, theme });
          await context.route(/\.js$/u, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
          const page = await context.newPage();
          await page.goto(`${site.origin}/`);
          const painted = await page.evaluate(() => ({
            start: document.documentElement.dataset['start'] ?? null,
            background: getComputedStyle(document.body).backgroundColor,
          }));
          const [red, green, blue] = [1, 3, 5].map((at) => String(Number.parseInt(background.slice(at, at + 2), 16)));
          assert.deepEqual(painted, { start: null, background: `rgb(${red ?? ''}, ${green ?? ''}, ${blue ?? ''})` });
        },
        { colorScheme },
      );
    }
  });

  it('is overruled when it lies: the page shows what the databases say, and the word is put right', async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness);
      await writeStartupTheme(harness, 'light');
      const app = await openApp(context);
      assert.deepEqual(await rootOf(app), { start: 'ready', lang: 'hi', theme: 'dark', presentation: 'simple', profile, scale: '1.375' });
      assert.equal(await readStartupTheme(app), 'dark');
    });
  });
});

// ── Nothing looks saved that is not, and nobody is hidden ─────────────────────────────────────

describe('when something goes wrong', () => {
  it('a change that could not be saved, nor the data read again, leaves the screen and is said not to be saved', async () => {
    await journey(
      async (context) => {
        await makePerson(await openHarness(context), { ...MAA, lang: 'en', presentation: 'everything', scale: 1 });
        const page = await openApp(context, { hash: '#/settings' });
        await page.evaluate(() => {
          IDBDatabase.prototype.transaction = () => {
            throw new DOMException('The database is gone.', 'InvalidStateError');
          };
        });
        await page.click('#scale-more');
        await page.waitForSelector('.foot .problem');
        assert.equal((await rootOf(page)).scale, '1');
        assert.equal(await page.locator('#undo').count(), 0);
        await page.reload();
        await page.waitForFunction(() => document.documentElement.dataset['start'] === 'ready');
        assert.equal((await rootOf(page)).scale, '1');
      },
      {},
      [/The database is gone/u, /InvalidStateError/u],
    );
  });

  it('the app starts again by itself once its database was closed under it, and saves again or says why it cannot', async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness, { ...MAA, lang: 'en', presentation: 'everything', scale: 1 });
      const page = await openApp(context, { hash: '#/settings' });
      const again = page.waitForEvent('load');
      await harness.evaluate(async (id) => window.harness.raiseLayout(id), profile);
      await again;
      await page.waitForSelector('[data-notice="notice.read-only"]');
      // The page says what start-up found just after it has drawn.
      await page.waitForFunction(() => document.documentElement.dataset['start'] !== undefined);
      assert.equal((await rootOf(page)).start, 'ready');
    });
  });

  it('a first run left open in one tab opens the person made in another, and makes no second one', async () => {
    await journey(async (context) => {
      const [left, used] = [await openApp(context), await openApp(context)];
      for (const page of [used, left]) {
        await page.click('#first-run-en');
        await page.click('#first-run-everything');
        await page.waitForFunction(() => document.documentElement.dataset['start'] === 'ready');
      }
      const [first, second] = [await rootOf(used), await rootOf(left)];
      assert.ok(first.profile !== null);
      assert.equal(second.profile, first.profile);
      const people = await left.evaluate(async (prefix) => (await indexedDB.databases()).filter(({ name }) => name?.startsWith(prefix) === true).length, DATABASES.person.name);
      assert.equal(people, 1);
    });
  });
});

// ── Undo restores ─────────────────────────────────────────────────────────────────────────────

describe('undo', () => {
  it('restores: adding notes and changing a setting, then undoing, leaves the content as it was', async () => {
    await journey(async (context) => {
      const page = await openHarness(context);
      const profile = await makePerson(page);
      await run(page, profile, [{ op: 'add', text: 'kept' }]);
      const notesBefore = await notes(page, profile);
      const settingsBefore = await page.evaluate(async (id) => window.harness.settings(id), profile);
      const outcome = await run(page, profile, [
        { op: 'add', text: 'one' },
        { op: 'add', text: 'two' },
        { op: 'theme', theme: 'light' },
      ]);
      assert.equal(outcome.status, 'written');
      assert.equal((await page.evaluate(async (id) => window.harness.undo(id), profile)).status, 'written');
      assert.deepEqual(await notes(page, profile), notesBefore);
      assert.deepEqual(await page.evaluate(async (id) => window.harness.settings(id), profile), settingsBefore);
      assert.equal(await readStartupTheme(page), 'dark', 'and so will the next page to open');
    });
  });
});

// ── The Temporal fallback ─────────────────────────────────────────────────────────────────────

const fallback = site.built.chunks.find((chunk) => chunk.inputs.some((input) => input.startsWith('node_modules/temporal-polyfill/')));

describe('Temporal', () => {
  it('is native in Chromium: the fallback is never fetched', async () => {
    assert.ok(fallback !== undefined);
    await journey(async (context) => {
      const fetched: string[] = [];
      context.on('request', (request) => {
        fetched.push(new URL(request.url()).pathname);
      });
      const app = await openApp(context);
      assert.equal((await rootOf(app)).start, 'first-run');
      assert.ok(fetched.includes(`/${site.built.entry}`), fetched.join(', '));
      assert.ok(!fetched.includes(`/${fallback.path}`), fetched.join(', '));
    });
  });

  it('is filled in where the browser lacks it: the fallback is fetched first, and the app runs on it', async () => {
    assert.ok(fallback !== undefined);
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness);
      const fetched: string[] = [];
      context.on('request', (request) => {
        fetched.push(new URL(request.url()).pathname);
      });
      const app = await openApp(context, { without: ['Temporal'] });
      assert.ok(fetched.includes(`/${fallback.path}`), fetched.join(', '));
      const root = await rootOf(app);
      assert.deepEqual([root.start, root.theme, root.profile], ['ready', 'dark', profile]);
      assert.equal(await app.evaluate(() => typeof Temporal.Now.instant().epochMilliseconds), 'number');
    });
  });
});
