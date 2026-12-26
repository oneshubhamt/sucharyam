/**
 * Hosting (BUILD §2): what is staged for Firebase is exactly the built app with the configuration beside
 * it, its headers match its page, and nothing in the repository deploys by itself.
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { PRODUCTION_LIMITS } from '../contracts/production-limits.ts';
import { HOSTING_TARGETS, RELEASE_CONFIG } from '../release.config.ts';
import { fromBase64 } from '../source/data/files/bytes.ts';
import { publicKeyOf } from '../source/data/files/hpke.ts';
import { firebaseConfig, firebaseProjects, headerRules, headersFor, rulesOf } from '../tools/hosting.ts';
import { ROOT, listFirstPartyFiles, makeScratchDir } from '../tools/repo.ts';
import { filesUnder, stageFirebase } from '../tools/stage.ts';

const scratch = makeScratchDir('stage-test');
after(() => {
  fs.rmSync(scratch, { recursive: true, force: true });
});

const COMMIT = 'a'.repeat(40);
const { folder, built } = await stageFirebase(path.join(scratch, 'firebase'), COMMIT, 'family');
const read = (file: string): string => fs.readFileSync(path.join(folder, file), 'utf8');
const rules = rulesOf(read('firebase.json'));

describe('the staged folder', () => {
  it('holds the built app in public/, and only the Firebase files and the release record beside it', () => {
    const files = filesUnder(folder);
    assert.deepEqual(files.filter((file) => !file.startsWith('public/')), ['.firebaserc', 'firebase.json', 'release.json']);
    assert.deepEqual(files.filter((file) => file.startsWith('public/')), built.files.map((file) => `public/${file.path}`).sort());
  });

  it('names the project, the release and the commit', () => {
    assert.deepEqual(JSON.parse(read('.firebaserc')), { projects: { default: 'sucharyam' }, targets: { sucharyam: { hosting: { family: ['sucharyam'] } } } });
    const record: unknown = JSON.parse(read('release.json'));
    assert.deepEqual(record, { release: built.release, commit: COMMIT, project: RELEASE_CONFIG.projects.family, files: built.files });
    assert.ok(read('public/index.html').includes(`<meta name="release" content="${built.release}" />`));
    assert.match(built.release, /^\d+\.\d+\.\d+\+[a-f0-9]{16}$/u);
  });

  it('refuses a source without its full commit, and any other place', async () => {
    await assert.rejects(stageFirebase(path.join(scratch, 'other'), 'abc123', 'family'), /full commit/u);
    await assert.rejects(stageFirebase('source', COMMIT, 'family'), /Refusing to stage/u);
    assert.ok(fs.existsSync(path.join(ROOT, 'source/main.ts')));
  });

  it("reaches one address only: the study's never carries the family's, nor the other way round", () => {
    const { projects } = RELEASE_CONFIG;
    assert.deepEqual(projects, { family: 'sucharyam', study: 'swasthos' }, 'the addresses the owner chose');
    assert.equal(new Set(Object.values(projects)).size, HOSTING_TARGETS.length, 'each has a project of its own');
    for (const target of HOSTING_TARGETS) {
      const config: unknown = JSON.parse(JSON.stringify(firebaseConfig(built, target)));
      assert.ok(typeof config === 'object' && config !== null && 'hosting' in config);
      assert.ok(typeof config.hosting === 'object' && config.hosting !== null && 'target' in config.hosting, 'one address, not a list');
      assert.equal(config.hosting.target, target);
      const project: string = projects[target];
      assert.deepEqual(firebaseProjects(target), { projects: { default: project }, targets: { [project]: { hosting: { [target]: [project] } } } });
    }
  });

  it('never answers a missing file with the page', () => {
    assert.ok(!read('firebase.json').includes('rewrites'));
  });
});

describe("each address's copy", () => {
  it('has its own name everywhere, and nowhere the other one', async () => {
    const study = await stageFirebase(path.join(scratch, 'study'), COMMIT, 'study');
    for (const [stage, own, other] of [
      [folder, 'Sucharyam', 'SwasthOS'],
      [study.folder, 'SwasthOS', 'Sucharyam'],
    ] as const) {
      // The addresses and the storage's own names are in small letters; the app's name never is.
      const texts = filesUnder(stage).filter((file) => /\.(?:html|js|css|json|svg|webmanifest|txt)$/u.test(file)).map((file) => [file, fs.readFileSync(path.join(stage, file), 'utf8')] as const);
      assert.deepEqual(texts.filter(([, text]) => text.includes(other)).map(([file]) => file), []);
      for (const file of ['public/index.html', 'public/manifest.webmanifest', 'public/service-worker.js']) assert.ok(texts.some(([name, text]) => name === file && text.includes(own)), file);
    }
  });

  it('makes its files for keys that are keys, and for no more than a file may hold', async () => {
    const { studyKeys } = RELEASE_CONFIG.editions.study;
    assert.ok(studyKeys.length <= PRODUCTION_LIMITS.studyKeysMax);
    assert.equal(new Set(studyKeys).size, studyKeys.length);
    for (const key of studyKeys) await publicKeyOf(crypto.subtle, fromBase64(key));
    assert.deepEqual(RELEASE_CONFIG.editions.family.studyKeys, []);
  });
});

describe('the headers', () => {
  it("let the page's one inline script run, and nothing from elsewhere", () => {
    const inline = /<script>([\s\S]*?)<\/script>/u.exec(read('public/index.html'))?.[1];
    assert.ok(inline !== undefined);
    const hash = createHash('sha256').update(inline).digest('base64');
    const policy = headersFor(rules, '/').get('Content-Security-Policy') ?? '';
    assert.ok(policy.includes(`script-src 'self' 'sha256-${hash}';`), policy);
    assert.ok(policy.startsWith("default-src 'none';"));
    assert.doesNotMatch(policy, /unsafe|https?:|\*/u);
  });

  it('come out of firebase.json as they went in', () => {
    assert.deepEqual(rules, headerRules(built.bootHash));
  });

  it('let a browser keep for good only the files named by their content', () => {
    for (const { path: file } of built.files) {
      const caching = headersFor(rules, `/${file}`).get('Cache-Control');
      const named = /^assets\/.+-[A-Z0-9]{8}\.\w+$/u.test(file);
      assert.equal(caching, named ? 'public, max-age=31536000, immutable' : 'no-cache', file);
    }
    assert.equal(headersFor(rules, '/').get('Cache-Control'), 'no-cache');
  });
});

describe('deploying', () => {
  it('is only ever done by hand: no script or workflow deploys, and no Firebase tool or credential is here', () => {
    const files = listFirstPartyFiles();
    const manifest: unknown = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    assert.ok(typeof manifest === 'object' && manifest !== null && 'scripts' in manifest);
    assert.doesNotMatch(JSON.stringify(manifest), /firebase-tools|firebase deploy/u);
    const workflows = files.filter((file) => file.startsWith('.github/'));
    assert.ok(workflows.length > 0);
    for (const file of workflows) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, file), 'utf8'), /firebase|npm run stage/iu, file);
    assert.deepEqual(files.filter((file) => /service-?account|\.firebaserc$|firebase\.json$|\.runtimeconfig/iu.test(file)), []);
  });
});
