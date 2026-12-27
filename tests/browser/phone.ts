/** What the journeys on someone else's phone share: a phone in Simple, and the way through its door. */

import assert from 'node:assert/strict';
import type { BrowserContext, Page } from 'playwright';
import { RULES } from '../../source/core/rules.ts';
import type { Language } from '../../source/domain/choices.ts';
import { audit, listed } from './audit-run.ts';
import { openApp, type AppOptions } from './pages.ts';

export const PHONE = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } } as const;

/** A screen is there, and answers taps: just after it took another's place it does not (`RULES.settleSeconds`). */
export async function screen(page: Page, name: string): Promise<void> {
  await page.waitForSelector(`main[data-screen="${name}"]:not(.settling)`);
}

/** The kit's audit finds nothing, at Simple's text size but where nobody has chosen Simple yet. */
export async function passes(page: Page, where: string, scale: number = RULES.simpleScale): Promise<void> {
  const findings = await audit(page, scale);
  assert.deepEqual(findings, [], `${where}:\n${listed(findings)}`);
}

/** A first run in `lang`, as Simple, which the study's app doesn't ask about. */
export async function firstRun(context: BrowserContext, lang: Language, options: AppOptions = {}): Promise<Page> {
  const page = await openApp(context, options);
  await page.tap(`#first-run-${lang}`);
  await page.waitForSelector('#first-run-simple, main[data-screen="today"]');
  if ((await page.locator('#first-run-simple').count()) > 0) await page.tap('#first-run-simple');
  await screen(page, 'today');
  return page;
}

/** From the day, through the door, to a screen that the settings lead to. */
export async function throughDoor(page: Page, to: 'setup' | 'files' | 'library'): Promise<void> {
  await page.tap('#family-door');
  await screen(page, 'family');
  await page.tap('#door-open');
  await screen(page, 'settings');
  await page.tap(`#settings-${to}`);
  await screen(page, to);
}
