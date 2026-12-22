/**
 * Stages the app for Firebase (BUILD §2): a folder the owner deploys from by hand. It holds the built app
 * in `public/`, `firebase.json` and `.firebaserc` beside it, and `release.json`, which says what was
 * staged and from which commit. Nothing here contacts Firebase, and no credential is read or written.
 */

import fs from 'node:fs';
import path from 'node:path';
import { RELEASE_CONFIG, type HostingTarget } from '../release.config.ts';
import { buildApp, invariant, type BuildResult } from './build-app.ts';
import { firebaseConfig, firebaseProjects } from './hosting.ts';
import { ROOT, relativeTo } from './repo.ts';

export const STAGE_FOLDER = 'dist/firebase';

export interface Staged {
  readonly folder: string;
  readonly built: BuildResult;
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/** Every file under `folder`, relative to it, sorted. */
export function filesUnder(folder: string): string[] {
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relativeTo(folder, path.join(entry.parentPath, entry.name)))
    .sort();
}

/** Builds the app into `<folder>/public` and writes the Firebase files for one address beside it. `commit` is the source's. */
export async function stageFirebase(folder: string, commit: string, target: HostingTarget): Promise<Staged> {
  invariant(/^[a-f0-9]{40}$/u.test(commit), 'Staging needs the full commit the app is built from.');
  const stage = path.resolve(ROOT, folder);
  const place = relativeTo(ROOT, stage);
  invariant(place === STAGE_FOLDER || place.startsWith('.tmp/'), `Refusing to stage into ${place}: use ${STAGE_FOLDER} or .tmp/.`);
  fs.rmSync(stage, { recursive: true, force: true });

  const built = await buildApp({ outDir: path.join(stage, 'public') });
  const { firebaseProject, sites } = RELEASE_CONFIG;
  fs.writeFileSync(path.join(stage, 'firebase.json'), json(firebaseConfig(built, target)), 'utf8');
  fs.writeFileSync(path.join(stage, '.firebaserc'), json(firebaseProjects(target)), 'utf8');
  fs.writeFileSync(path.join(stage, 'release.json'), json({ release: built.release, commit, project: firebaseProject, site: sites[target], files: built.files }), 'utf8');

  invariant(
    JSON.stringify(filesUnder(built.outDir)) === JSON.stringify(built.files.map((file) => file.path).sort()),
    'The staged public folder does not hold exactly the files the build made.',
  );
  return { folder: stage, built };
}
