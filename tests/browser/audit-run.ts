/**
 * Runs the kit's accessibility audit (`audit.ts`) in a page: bundles it once, runs it in the page, and calls it there.
 */

import { build } from 'esbuild';
import type { Page } from 'playwright';
import { RULES } from '../../source/core/rules.ts';
import { CONTRAST, REM_PX, SIZE } from '../../source/ui/kit/tokens.ts';
import { ROOT } from '../../tools/repo.ts';
import type { Finding } from './audit.ts';

let bundled: Promise<string> | null = null;

async function script(): Promise<string> {
  bundled ??= build({
    absWorkingDir: ROOT,
    entryPoints: ['tests/browser/audit.ts'],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    logLevel: 'silent',
  }).then((result) => result.outputFiles.map((file) => file.text).join('\n'));
  return bundled;
}

async function ready(page: Page): Promise<void> {
  if (await page.evaluate(() => 'kitAudit' in window)) return;
  // Through the browser's debugger, not a script tag, which the hosting's security policy rightly refuses.
  await page.evaluate(await script());
}

/** Waits for fonts and motion to settle, then audits the page at the text size it is drawn at. */
export async function audit(page: Page, scale: number = RULES.textScaleMin): Promise<Finding[]> {
  await ready(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
  });
  return page.evaluate((options) => window.kitAudit.auditPage(options), { minTarget: SIZE.touch * REM_PX, scale, textContrast: CONTRAST.text, largeTextContrast: CONTRAST.large });
}

/** What shows where focus is: an outline, a shadow, `none`, or `null` when nothing has focus. */
export async function focusRing(page: Page): Promise<string | null> {
  await ready(page);
  return page.evaluate(() => window.kitAudit.focusRing());
}

/** The findings, one per line, for a failing assertion's message. */
export function listed(findings: readonly Finding[]): string {
  return findings.map((finding) => `${finding.check}: ${finding.where}: ${finding.detail}`).join('\n');
}
