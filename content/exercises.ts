/**
 * The exercise library (PLAN §10): every version of every exercise, oldest first, so a plan pinned to one
 * keeps working. What is to come is in docs/EXERCISES.md.
 */

import type { Exercise } from '../source/domain/exercise.ts';
import { ANKLE_PUMPS } from './exercises/ankle-pumps.ts';
import { BRIDGE } from './exercises/bridge.ts';
import { CALF_STRETCH } from './exercises/calf-stretch.ts';
import { FEET_TOGETHER_STAND } from './exercises/feet-together-stand.ts';
import { HEEL_RAISE } from './exercises/heel-raise.ts';
import { HEEL_SLIDE } from './exercises/heel-slide.ts';
import { ONE_FOOT_IN_FRONT } from './exercises/one-foot-in-front.ts';
import { QUAD_SET } from './exercises/quad-set.ts';
import { SEATED_HAMSTRING_STRETCH } from './exercises/seated-hamstring-stretch.ts';
import { SEATED_KNEE_BEND } from './exercises/seated-knee-bend.ts';
import { SEATED_KNEE_EXTENSION } from './exercises/seated-knee-extension.ts';
import { SHORT_ARC_QUAD } from './exercises/short-arc-quad.ts';
import { SIDE_LEG_LIFT } from './exercises/side-leg-lift.ts';
import { SIT_TO_STAND } from './exercises/sit-to-stand.ts';
import { SIT_TO_STAND_WITH_HANDS } from './exercises/sit-to-stand-with-hands.ts';
import { STRAIGHT_LEG_RAISE } from './exercises/straight-leg-raise.ts';
import { WALKING } from './exercises/walking.ts';
import { WEIGHT_SHIFT } from './exercises/weight-shift.ts';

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
  [SEATED_KNEE_BEND],
  [SEATED_HAMSTRING_STRETCH],
  [CALF_STRETCH],
  [WEIGHT_SHIFT],
  [FEET_TOGETHER_STAND],
  [ONE_FOOT_IN_FRONT],
  [WALKING],
];
