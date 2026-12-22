/**
 * The release identity, and the only place it is written (BUILD §2). The build stamps it into the page
 * and the service worker; staging names the Firebase project from it.
 *
 * Raise `release` by hand when a version is to be told from the last one. It need not change for the app
 * to update: every build also carries a fingerprint of its own files, and that is what a browser
 * compares. The release is provenance, never a compatibility gate (DATA §2): stored data has format
 * numbers of its own.
 */

/**
 * The two addresses the app is served from (owner, 22 Dec 2026). The study has its own, so a change made for the family
 * never reaches a patient mid-study: each is staged and deployed on its own.
 */
export const HOSTING_TARGETS = ['family', 'study'] as const;
export type HostingTarget = (typeof HOSTING_TARGETS)[number];

export interface ReleaseConfig {
  /** Three whole numbers. The first is 0 until the new app replaces the gym tracker (package 1.8). */
  readonly release: string;
  /** The Firebase project that hosts the app (owner, 22 Dec 2026). Not a secret. */
  readonly firebaseProject: string;
  /** Each address's Firebase Hosting site, at `<site>.web.app`. The first is the project's own; the owner creates the other. */
  readonly sites: { readonly [K in HostingTarget]: string };
}

export const RELEASE_CONFIG: ReleaseConfig = {
  release: '0.1.0',
  firebaseProject: 'sucharyam',
  sites: { family: 'sucharyam', study: 'sucharyam-study' },
};
