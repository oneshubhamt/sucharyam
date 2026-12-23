/**
 * The exercise library (PLAN §10): every version of every exercise, oldest first, so a plan pinned to one
 * keeps working. What is to come is in docs/EXERCISES.md.
 */

import type { Exercise } from '../source/domain/exercise.ts';
import { ANKLE_PUMPS } from './exercises/ankle-pumps.ts';
import { BRIDGE } from './exercises/bridge.ts';
import { HEEL_RAISE } from './exercises/heel-raise.ts';
import { HEEL_SLIDE } from './exercises/heel-slide.ts';
import { QUAD_SET } from './exercises/quad-set.ts';
import { SEATED_KNEE_EXTENSION } from './exercises/seated-knee-extension.ts';
import { SHORT_ARC_QUAD } from './exercises/short-arc-quad.ts';
import { SIDE_LEG_LIFT } from './exercises/side-leg-lift.ts';
import { SIT_TO_STAND } from './exercises/sit-to-stand.ts';
import { SIT_TO_STAND_WITH_HANDS } from './exercises/sit-to-stand-with-hands.ts';
import { STRAIGHT_LEG_RAISE } from './exercises/straight-leg-raise.ts';

export const EXERCISES: readonly (readonly Exercise[])[] = [
  [ANKLE_PUMPS],
  [QUAD_SET],
  [HEEL_SLIDE],
  [STRAIGHT_LEG_RAISE],
  [SHORT_ARC_QUAD],
  [BRIDGE],
  [SIDE_LEG_LIFT],
  [SEATED_KNEE_EXTENSION],
  [SIT_TO_STAND],
  [SIT_TO_STAND_WITH_HANDS],
  [HEEL_RAISE],
];
