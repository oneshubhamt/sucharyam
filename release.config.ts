/**
 * The release identity, and the only place it is written (BUILD §2). The build stamps it into the page
 * and the service worker; staging names the Firebase project from it.
 *
 * Raise `release` by hand when a version is to be told from the last one. It need not change for the app
 * to update: every build also carries a fingerprint of its own files, and that is what a browser
 * compares. The release is provenance, never a compatibility gate (DATA §2): stored data has format
 * numbers of its own.
 */

import { EDITION, type Edition } from './source/domain/edition.ts';

/**
 * The two addresses the app is served from (owner, 22 Dec 2026). The study has its own, in a Firebase project of its own,
 * so a change made for the family never reaches a patient mid-study: each is staged and deployed by itself.
 */
export const HOSTING_TARGETS = ['family', 'study'] as const;
export type HostingTarget = (typeof HOSTING_TARGETS)[number];

export interface ReleaseConfig {
  /** Three whole numbers. The first is 0 until the new app replaces the gym tracker (package 1.8). */
  readonly release: string;
  /** The Firebase project that serves each address, at `<project>.web.app`: a project's first site has its name. Not a secret. */
  readonly projects: { readonly [K in HostingTarget]: string };
  /** What each address's copy is named, and the study's keys. */
  readonly editions: { readonly [K in HostingTarget]: Edition & { readonly id: K } };
}

/**
 * The public keys that open the study's files: the owner's sister's and a sealed spare (LEDGER, item 11). They are made on
 * her own computer, by the reader (`npm run reader`), which gives the line to put here; the private halves never come
 * into this repository. Until there is one, no file can be made for the study, and the app says so.
 */
const STUDY_KEYS: readonly string[] = [];

export const RELEASE_CONFIG: ReleaseConfig = {
  release: '0.1.0',
  projects: { family: 'sucharyam', study: 'swasthos' },
  editions: {
    family: { ...EDITION, id: 'family' },
    study: { id: 'study', name: 'SwasthOS', studyKeys: STUDY_KEYS },
  },
};
