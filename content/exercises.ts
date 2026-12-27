/**
 * The exercise library (PLAN §10): every version of every exercise, oldest first, so a plan pinned to one
 * keeps working. What is to come is in docs/EXERCISES.md.
 */

import type { Exercise } from '../source/domain/exercise.ts';
import { ANKLE_PUMPS } from './exercises/ankle-pumps.ts';
import { BAND_KNEE_STRAIGHTENING } from './exercises/band-knee-straightening.ts';
import { BRIDGE } from './exercises/bridge.ts';
import { BUTTOCK_SQUEEZE } from './exercises/buttock-squeeze.ts';
import { CALF_STRETCH } from './exercises/calf-stretch.ts';
import { CHAIR_PUSH_UP } from './exercises/chair-push-up.ts';
import { DEEP_BREATHING } from './exercises/deep-breathing.ts';
import { FEET_TOGETHER_STAND } from './exercises/feet-together-stand.ts';
import { HEEL_ON_A_ROLL } from './exercises/heel-on-a-roll.ts';
import { HEEL_PRESS } from './exercises/heel-press.ts';
import { HEEL_RAISE } from './exercises/heel-raise.ts';
import { HEEL_SLIDE } from './exercises/heel-slide.ts';
import { HELPED_KNEE_BEND } from './exercises/helped-knee-bend.ts';
import { LOW_STEP_UP } from './exercises/low-step-up.ts';
import { LYING_LEG_SLIDE } from './exercises/lying-leg-slide.ts';
import { LYING_THIGH_STRETCH } from './exercises/lying-thigh-stretch.ts';
import { ONE_FOOT_IN_FRONT } from './exercises/one-foot-in-front.ts';
import { PRONE_KNEE_STRAIGHTENING } from './exercises/prone-knee-straightening.ts';
import { QUAD_SET } from './exercises/quad-set.ts';
import { SEATED_HAMSTRING_STRETCH } from './exercises/seated-hamstring-stretch.ts';
import { SEATED_KNEE_BEND } from './exercises/seated-knee-bend.ts';
import { SEATED_KNEE_EXTENSION } from './exercises/seated-knee-extension.ts';
import { SHORT_ARC_QUAD } from './exercises/short-arc-quad.ts';
import { SIDE_LEG_LIFT } from './exercises/side-leg-lift.ts';
import { SINGLE_LEG_SIT_TO_STAND } from './exercises/single-leg-sit-to-stand.ts';
import { SIT_TO_STAND } from './exercises/sit-to-stand.ts';
import { SIT_TO_STAND_WITH_HANDS } from './exercises/sit-to-stand-with-hands.ts';
import { SMALL_KNEE_BEND } from './exercises/small-knee-bend.ts';
import { STANDING_HEEL_LIFT } from './exercises/standing-heel-lift.ts';
import { STANDING_LEG_BACK } from './exercises/standing-leg-back.ts';
import { STANDING_SIDE_LEG_LIFT } from './exercises/standing-side-leg-lift.ts';
import { STEP_DOWN } from './exercises/step-down.ts';
import { STRAIGHT_LEG_RAISE } from './exercises/straight-leg-raise.ts';
import { STRAP_HAMSTRING_STRETCH } from './exercises/strap-hamstring-stretch.ts';
import { STRAP_HEEL_SLIDE } from './exercises/strap-heel-slide.ts';
import { WALKING } from './exercises/walking.ts';
import { WALL_SIT } from './exercises/wall-sit.ts';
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
  [HEEL_ON_A_ROLL],
  [BUTTOCK_SQUEEZE],
  [HEEL_PRESS],
  [LYING_LEG_SLIDE],
  [CHAIR_PUSH_UP],
  [SMALL_KNEE_BEND],
  [STANDING_SIDE_LEG_LIFT],
  [STANDING_LEG_BACK],
  [STANDING_HEEL_LIFT],
  [LOW_STEP_UP],
  [DEEP_BREATHING],
  [WALL_SIT],
  [STEP_DOWN],
  [HELPED_KNEE_BEND],
  [SINGLE_LEG_SIT_TO_STAND],
  [STRAP_HEEL_SLIDE],
  [STRAP_HAMSTRING_STRETCH],
  [BAND_KNEE_STRAIGHTENING],
  [LYING_THIGH_STRETCH],
  [PRONE_KNEE_STRAIGHTENING],
];
