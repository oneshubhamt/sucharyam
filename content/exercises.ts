/**
 * The exercise library (PLAN §10): every version of every exercise, oldest first, so a plan pinned to one
 * keeps working. The first is package 1.4b-1's proof; the study's follow in S.2, and the gym's in 1.5.
 */

import type { Exercise } from '../source/domain/exercise.ts';
import { SIT_TO_STAND } from './exercises/sit-to-stand.ts';

export const EXERCISES: readonly (readonly Exercise[])[] = [[SIT_TO_STAND]];
