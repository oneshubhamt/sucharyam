/**
 * npm run stage: makes `dist/firebase/`, from which the owner deploys by hand (BUILD §2). It deploys
 * nothing itself. `npm run stage` is for the family's address, `npm run stage -- study` for the study's; the
 * folder holds one at a time. It first checks that:
 *
 * - every change is committed, so the staged app is the commit it names;
 * - `npm audit` finds nothing in the lockfile (a release check; it needs the network).
 *
 * At the end it says what is still missing before anyone but a tester may use it (`tools/readiness.ts`).
 */

import { spawnSync } from 'node:child_process';
import { notReady } from '../tools/readiness.ts';
import { STAGE_FOLDER, stageFirebase } from '../tools/stage.ts';
import { HOSTING_TARGETS, RELEASE_CONFIG } from '../release.config.ts';
import { isOneOf } from '../source/domain/choices.ts';
import { ROOT, run } from '../tools/repo.ts';

function stop(why: string): never {
  console.error(`Nothing was staged. ${why}`);
  process.exit(1);
}

const [target = 'family', ...more] = process.argv.slice(2);
if (!isOneOf(HOSTING_TARGETS, target) || more.length > 0) stop(`Say which address: ${HOSTING_TARGETS.join(' or ')}.`);

const changes = run('git', ['status', '--porcelain']);
if (changes.status !== 0) stop(`git could not say what has changed:\n${changes.stderr}`);
if (changes.stdout.trim() !== '') stop(`Commit these changes first, so the staged app is what its commit says:\n${changes.stdout}`);

// npm is a script on Windows, which only a shell can start; the command is fixed text.
const audit = spawnSync('npm audit', { cwd: ROOT, encoding: 'utf8', shell: true });
if (audit.status !== 0) stop(`npm audit found something, or could not reach the network:\n${audit.stdout}${audit.stderr}`);

const { built } = await stageFirebase(STAGE_FOLDER, run('git', ['rev-parse', 'HEAD']).stdout.trim(), target);
const { name } = RELEASE_CONFIG.editions[target];
const missing = notReady(target);
console.log(`${name} ${built.release} is staged in ${STAGE_FOLDER}/ (${String(built.files.length)} files) for the ${target}'s address, https://${RELEASE_CONFIG.projects[target]}.web.app.

Try it here first:   npm run launch
Deploy it by hand:   cd ${STAGE_FOLDER}, then: firebase deploy --only hosting

${missing.length === 0 ? 'Nothing the repository knows of is missing. See docs/LEDGER.md for what only people can say.' : `Not yet for patients, nor for the owner's mother:\n${missing.map((one) => `- ${one}`).join('\n')}`}`);
