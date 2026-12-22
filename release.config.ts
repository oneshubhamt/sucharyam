/**
 * The release identity, and the only place it is written (BUILD §2). The build stamps it into the page
 * and the service worker; staging names the Firebase project from it.
 *
 * Raise `release` by hand when a version is to be told from the last one. It need not change for the app
 * to update: every build also carries a fingerprint of its own files, and that is what a browser
 * compares. The release is provenance, never a compatibility gate (DATA §2): stored data has format
 * numbers of its own.
 */

export interface ReleaseConfig {
  /** Three whole numbers. The first is 0 until the new app replaces the gym tracker (package 1.8). */
  readonly release: string;
  /** The Firebase project that hosts the app (owner, 7 Dec 2026), at `<project>.web.app`. Not a secret. It keeps the app's first name, since a project's id cannot be changed. */
  readonly firebaseProject: string;
}

export const RELEASE_CONFIG: ReleaseConfig = {
  release: '0.1.0',
  firebaseProject: 'swasthos',
};
