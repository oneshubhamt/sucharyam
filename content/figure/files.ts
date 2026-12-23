/**
 * Where the browser finds each person's files (PLAN §10). Only the app's bundler can read these imports, so
 * tests read the files from the folder instead. Everything here is fetched when a figure is first shown,
 * and kept for offline use from then on.
 */

import type { PersonId } from '../../source/domain/figure-person.ts';
import femaleFace from './female-face.webp';
import femaleShape from './female.bin';
import femaleOlderFace from './female-older-face.webp';
import femaleOlderShape from './female-older.bin';
import maleFace from './male-face.webp';
import maleShape from './male.bin';
import maleOlderFace from './male-older-face.webp';
import maleOlderShape from './male-older.bin';

export const FIGURE_FILES: Readonly<Record<PersonId, { readonly shape: string; readonly face: string }>> = {
  female: { shape: femaleShape, face: femaleFace },
  male: { shape: maleShape, face: maleFace },
  'female-older': { shape: femaleOlderShape, face: femaleOlderFace },
  'male-older': { shape: maleOlderShape, face: maleOlderFace },
};
