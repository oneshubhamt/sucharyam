/**
 * What the browser journeys share: the app as it ships, served with the harness page beside it
 * (`site.ts`), a fresh browser context per journey (so each starts with empty storage) that fails
 * on any page error, and small readers of what a page shows and stores. Each test file that imports this
 * gets a site of its own, closed when its tests end.
 */

import assert from 'node:assert/strict';
import { after } from 'node:test';
import type { BrowserContext, BrowserContextOptions, Page } from 'playwright';
import { LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { isPlainObject } from '../../source/domain/codec.ts';
import { isProfileId, type ProfileId } from '../../source/domain/profile-id.ts';
import { openAddress } from './engine.ts';
import { serveSite } from './site.ts';
import type { NewPerson, Notes, Outcome, Step } from './harness.ts';

export const site = await serveSite('journeys');
after(async () => {
  await site.close();
});

/**
 * Runs a journey in a fresh context (empty storage); an error in any of its pages fails it, but for the
 * console messages a journey causes on purpose (`expected`).
 */
export async function journey(
  work: (context: BrowserContext) => Promise<void>,
  options: BrowserContextOptions = {},
  expected: readonly RegExp[] = [],
): Promise<void> {
  const context = await site.browser.newContext(options);
  // Every step of a journey takes well under a second; a missing answer fails in ten, not thirty.
  context.setDefaultTimeout(10_000);
  const problems: string[] = [];
  context.on('page', (page) => {
    page.on('pageerror', (error) => {
      problems.push(`${page.url()}: ${error.message}`);
    });
    page.on('console', (message) => {
      if (message.type() === 'error' && !expected.some((pattern) => pattern.test(message.text()))) problems.push(`${page.url()}: ${message.text()}`);
    });
  });
  try {
    await work(context);
    assert.deepEqual(problems, []);
  } catch (error) {
    // "Timeout exceeded" says nothing of why: what the pages reported and showed is said beside it.
    console.warn([...problems, ...(await Promise.all(context.pages().map(shown)))].join('\n'));
    throw error;
  } finally {
    await context.close();
  }
}

/** What a page shows, for the log of a journey that failed. */
async function shown(page: Page): Promise<string> {
  const soon = { timeout: 2000 };
  try {
    return `${page.url()} showed (${(await page.locator('html').getAttribute('style', soon)) ?? 'no style'}):\n${await page.locator('body').innerText(soon)}`;
  } catch {
    return `${page.url()} did not answer`;
  }
}

export async function openHarness(context: BrowserContext, origin = site.origin): Promise<Page> {
  const page = await context.newPage();
  await openAddress(page, `${origin}/harness.html`);
  await page.waitForFunction(() => 'harness' in window);
  return page;
}

export interface AppOptions {
  /** Globals taken away before the page's own scripts run, as on a browser that lacks them: `Temporal`, `Intl.Segmenter`. */
  readonly without?: readonly string[];
  /** The address to open, such as `#/settings`. */
  readonly hash?: string;
  /** Another copy of the app than this file's `site`. */
  readonly origin?: string;
  /**
   * The moment the page's clock starts at; the test then moves it on (`page.clock`). The page is left to the
   * fallback for Temporal, which reads that clock: the browser's own Temporal reads the computer's.
   */
  readonly from?: string;
}

/** Opens the app and waits until start-up has said what it found; fails at once if the page throws first. */
export async function openApp(context: BrowserContext, options: AppOptions = {}): Promise<Page> {
  const page = await context.newPage();
  if (options.from !== undefined) await page.clock.install({ time: new Date(options.from) });
  const without = [...(options.without ?? []), ...(options.from === undefined ? [] : ['Temporal'])];
  if (without.length > 0) {
    await page.addInitScript((paths) => {
      for (const name of paths) {
        const parts = name.split('.');
        const last = parts.pop();
        if (last === undefined) continue;
        let owner: object | null = globalThis;
        for (const part of parts) {
          const next: unknown = owner === null ? null : Reflect.get(owner, part);
          owner = (typeof next === 'object' || typeof next === 'function') && next !== null ? next : null;
        }
        // Take it from wherever it is defined: the object itself or one of its prototypes.
        while (owner !== null && !Object.hasOwn(owner, last)) owner = Reflect.getPrototypeOf(owner);
        if (owner !== null) Reflect.deleteProperty(owner, last);
      }
    }, without);
  }
  // Settles with the error's message, or with null once the page closes: never left to reject unheard.
  const threw = page.waitForEvent('pageerror', { timeout: 0 }).then(
    (error) => error.message,
    () => null,
  );
  await openAddress(page, `${options.origin ?? site.origin}/${options.hash ?? ''}`);
  const started = page.waitForFunction(() => document.documentElement.dataset['start'] !== undefined).then(() => null);
  const problem = await Promise.race([started, threw]);
  if (problem !== null) assert.fail(`The page threw while starting: ${problem}`);
  return page;
}

export interface Root {
  readonly start: string | null;
  readonly lang: string;
  readonly theme: string | null;
  readonly presentation: string | null;
  readonly profile: string | null;
  readonly scale: string;
}

/** What the page's root element says. */
export async function rootOf(page: Page): Promise<Root> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return {
      start: root.dataset['start'] ?? null,
      lang: root.lang,
      theme: root.dataset['theme'] ?? null,
      presentation: root.dataset['presentation'] ?? null,
      profile: root.dataset['profileScope'] ?? null,
      scale: root.style.getPropertyValue('--scale'),
    };
  });
}

/** The word kept for the next page to open in: `light`, `dark` or none. */
export async function readStartupTheme(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), LOCAL_STORAGE_KEYS.theme);
}

export async function writeStartupTheme(page: Page, word: string): Promise<void> {
  await page.evaluate(([key, value]) => {
    localStorage.setItem(key, value);
  }, [LOCAL_STORAGE_KEYS.theme, word] as const);
}

export async function readHealth(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), LOCAL_STORAGE_KEYS.storageHealth);
}

/** Makes a person through the real data layer, as the app does, on the harness page. */
export async function makePerson(page: Page, person: NewPerson): Promise<ProfileId> {
  const id = await page.evaluate(async (input) => window.harness.makePerson(input), person);
  assert.ok(isProfileId(id), id);
  return id;
}

export async function run(page: Page, profile: string, steps: readonly Step[]): Promise<Outcome> {
  return page.evaluate(async (input) => window.harness.run(input.profile, input.steps), { profile, steps });
}

export async function notes(page: Page, profile: string): Promise<Notes> {
  return page.evaluate(async (id) => window.harness.notes(id), profile);
}

export async function counter(page: Page, profile: string): Promise<number> {
  return page.evaluate(async (id) => window.harness.counter(id), profile);
}

/** Every entry of a kind in the person's database, opened. */
export async function openedEntries(page: Page, profile: string, kind: string): Promise<readonly Readonly<Record<string, unknown>>[]> {
  const entries = await page.evaluate(async (input) => window.harness.opened(input.profile, input.kind), { profile, kind });
  return entries.filter(isPlainObject);
}

/** Makes a stored entry one of a newer format, as a newer version of the app would leave it. */
export async function makeNewer(page: Page, profile: string, store: string, id: string): Promise<void> {
  await page.evaluate(async (input) => window.harness.makeNewer(input.profile, input.store, input.id), { profile, store, id });
}

export const EVERY_STORE = ['records', 'facts', 'settings', 'meta'] as const;

export async function snapshot(page: Page, profile: string, stores: readonly string[] = EVERY_STORE): Promise<string> {
  return page.evaluate(async (input) => window.harness.snapshot(input.profile, input.stores), { profile, stores });
}

/** The person's settings as stored, by key. */
export async function storedSettings(page: Page, profile: string): Promise<Readonly<Record<string, unknown>>> {
  return page.evaluate(async (id) => window.harness.settings(id), profile);
}
