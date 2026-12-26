/**
 * Which of its two addresses this copy of the app is for (owner, 24 Dec 2026): the family's, where it is named
 * Sucharyam, or the study's, where patients know it as SwasthOS. Every word on screen, the icon's name, reminders and
 * file names take the app's name from here, and nowhere else.
 *
 * This is the family's. The build puts the study's in its place for the study's address (`release.config.ts`,
 * `tools/build-app.ts`), so neither copy holds the other's name.
 */

export interface Edition {
  readonly id: 'family' | 'study';
  /** The app's name, the same in every language. */
  readonly name: string;
  /** The public keys that the study's file is encrypted to (SECURITY §4), as `npm run reader` makes them. Not secrets. */
  readonly studyKeys: readonly string[];
}

export const EDITION: Edition = { id: 'family', name: 'Sucharyam', studyKeys: [] };
