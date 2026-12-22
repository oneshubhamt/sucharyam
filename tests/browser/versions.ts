/**
 * Two versions of the app on one address, for the journeys through an update: the app as it is, and the
 * next version, built from a copy of the source with one screen changed. `deploy` puts a version on the
 * address as Firebase does: its files replace the last version's, which are then gone.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { Browser } from 'playwright';
import { buildApp, type BuildResult } from '../../tools/build-app.ts';
import { headerRules } from '../../tools/hosting.ts';
import { ROOT, makeScratchDir, relativeTo } from '../../tools/repo.ts';
import { serveFolder } from '../../tools/serve.ts';
import { launchBrowser } from './engine.ts';

export interface Versions {
  readonly origin: string;
  readonly browser: Browser;
  readonly first: BuildResult;
  readonly next: BuildResult;
  /** The folder being served, for a test that spoils a deployment. */
  readonly live: string;
  /** Puts a version on the address, and the host back on the network. */
  deploy(version: BuildResult): void;
  unplug(): void;
  close(): Promise<void>;
}

/** The screen the next version changes; its class shows which version drew it. */
const CHANGED = 'source/ui/places/body.ts';

export async function serveVersions(): Promise<Versions> {
  const scratch = makeScratchDir('versions');
  const first = await buildApp({ outDir: relativeTo(ROOT, path.join(scratch, 'first')) });

  const copy = path.join(scratch, 'copy');
  for (const folder of ['source', 'contracts', 'content']) fs.cpSync(path.join(ROOT, folder), path.join(copy, folder), { recursive: true });
  const screen = path.join(copy, CHANGED);
  fs.appendFileSync(screen, "\ndocument.documentElement.dataset['nextVersion'] = 'yes';\n", 'utf8');
  const next = await buildApp({ root: copy, outDir: '.tmp/next' });

  const live = path.join(scratch, 'live');
  const deploy = (version: BuildResult): void => {
    fs.rmSync(live, { recursive: true, force: true });
    fs.cpSync(version.outDir, live, { recursive: true });
  };
  deploy(first);
  const served = await serveFolder(live, { rules: headerRules(first.bootHash) });
  const browser = await launchBrowser();
  return {
    origin: served.origin,
    browser,
    first,
    next,
    live,
    deploy: (version) => {
      deploy(version);
      served.plug();
    },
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
