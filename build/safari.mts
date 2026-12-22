/**
 * The browser journeys again, in the engine Safari and every iPhone browser use (WebKit, as Playwright
 * builds it; owner, 22 Dec 2026). GitHub runs it beside `npm run check`. What only Chromium can do (slowing the CPU,
 * giving its own verdict on the manifest) says so and is skipped. Needs `npx playwright install webkit`.
 */

import { spawnSync } from 'node:child_process';
import { ROOT, TEST_FILE, listFirstPartyFiles } from '../tools/repo.ts';

const files = listFirstPartyFiles().filter((file) => TEST_FILE.test(file) && file.startsWith('tests/browser/'));
const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', '--test-concurrency=2', ...files], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, TZ: 'Asia/Kolkata', BROWSER_ENGINE: 'webkit' },
});
if (result.error !== undefined) throw result.error;
process.exit(files.length === 0 ? 1 : (result.status ?? 1));
