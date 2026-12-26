/**
 * The app as it ships, served for a real browser (BUILD §3: run the real thing): built into a scratch
 * folder, with the journeys' harness page beside it, served from 127.0.0.1 with the hosting's own headers
 * (`tools/hosting.ts`), so a policy that broke the app would fail its journeys, and Chromium launched to
 * open it. Used by the browser journeys and by the tap-response budget's measurement.
 */

import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import type { Browser } from 'playwright';
import { RELEASE_CONFIG, type HostingTarget } from '../../release.config.ts';
import { buildApp, type BuildResult } from '../../tools/build-app.ts';
import { headerRules } from '../../tools/hosting.ts';
import { ROOT, makeScratchDir, relativeTo } from '../../tools/repo.ts';
import { practiceKey } from '../../tools/practice-key.ts';
import { serveFolder } from '../../tools/serve.ts';
import { launchBrowser } from './engine.ts';

export interface Site {
  /** What the study's file is made for here, and its code: for the reader. */
  readonly key: Awaited<ReturnType<typeof practiceKey>>;
  readonly origin: string;
  readonly browser: Browser;
  readonly built: BuildResult;
  unplug(): void;
  close(): Promise<void>;
}

/** Builds the app as one address has it, with a practice key, and the harness page, `harness.html`; serves it, and launches the browser. */
export async function serveSite(name: string, target: HostingTarget = 'family'): Promise<Site> {
  const scratch = makeScratchDir(name);
  const site = path.join(scratch, 'site');
  const key = await practiceKey();
  const built = await buildApp({ outDir: relativeTo(ROOT, site), edition: { ...RELEASE_CONFIG.editions[target], studyKeys: [key.publicLine] } });
  await build({
    absWorkingDir: ROOT,
    entryPoints: ['tests/browser/harness.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: path.join(site, 'harness.js'),
    logLevel: 'silent',
  });
  fs.writeFileSync(
    path.join(site, 'harness.html'),
    '<!doctype html>\n<html lang="en">\n<meta charset="utf-8" />\n<title>Journeys</title>\n<script type="module" src="harness.js"></script>\n</html>\n',
    'utf8',
  );

  const served = await serveFolder(site, { rules: headerRules(built.bootHash) });
  const browser = await launchBrowser();

  return {
    key,
    origin: served.origin,
    browser,
    built,
    unplug: () => {
      served.unplug();
    },
    close: async () => {
      await browser.close();
      await served.close();
      fs.rmSync(scratch, { recursive: true, force: true });
    },
  };
}
