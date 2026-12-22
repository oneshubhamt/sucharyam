/**
 * Where the browser finds each person's files (PLAN §10). Only the app's bundler can read these imports, so
 * tests read the files from the folder instead. Everything here is fetched when a figure is first shown,
 * and kept for offline use from then on.
 */

import type { PersonId } from '../../source/domain/figure-person.ts';
import femaleDetailParts from './female-detail-parts.webp';
import femaleDetailRelief from './female-detail-relief.webp';
import femaleDetail from './female-detail.bin';
import femaleFace from './female-face.webp';
import femaleShape from './female.bin';
import femaleOlderDetailParts from './female-older-detail-parts.webp';
import femaleOlderDetailRelief from './female-older-detail-relief.webp';
import femaleOlderDetail from './female-older-detail.bin';
import femaleOlderFace from './female-older-face.webp';
import femaleOlderShape from './female-older.bin';
import maleDetailParts from './male-detail-parts.webp';
import maleDetailRelief from './male-detail-relief.webp';
import maleDetail from './male-detail.bin';
import maleFace from './male-face.webp';
import maleShape from './male.bin';
import maleOlderDetailParts from './male-older-detail-parts.webp';
import maleOlderDetailRelief from './male-older-detail-relief.webp';
import maleOlderDetail from './male-older-detail.bin';
import maleOlderFace from './male-older-face.webp';
import maleOlderShape from './male-older.bin';

export interface PersonFiles {
  readonly shape: string;
  readonly face: string;
  /** The detailed look's own files, more than twice the size. */
  readonly detail: { readonly shape: string; readonly parts: string; readonly relief: string };
}

export const PERSON_FILES: Readonly<Record<PersonId, PersonFiles>> = {
  female: { shape: femaleShape, face: femaleFace, detail: { shape: femaleDetail, parts: femaleDetailParts, relief: femaleDetailRelief } },
  'female-older': { shape: femaleOlderShape, face: femaleOlderFace, detail: { shape: femaleOlderDetail, parts: femaleOlderDetailParts, relief: femaleOlderDetailRelief } },
  male: { shape: maleShape, face: maleFace, detail: { shape: maleDetail, parts: maleDetailParts, relief: maleDetailRelief } },
  'male-older': { shape: maleOlderShape, face: maleOlderFace, detail: { shape: maleOlderDetail, parts: maleOlderDetailParts, relief: maleOlderDetailRelief } },
};
