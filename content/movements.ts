/**
 * The movements as they are written (PLAN §10), by the names exercises give them. The app never reads them:
 * after a change, `npm run figure:movements` works them out on each person for it. They are drafts, from
 * docs/PREHAB_DRAFT.md; every angle and hold is for a physiotherapist to check.
 */

import { ANKLE_PUMPS } from './movements/ankle-pumps.ts';
import { FEET_TOGETHER_STAND, ONE_FOOT_IN_FRONT, WEIGHT_SHIFT } from './movements/balance.ts';
import { BAND_KNEE_STRAIGHTENING } from './movements/band-knee-straightening.ts';
import { BRIDGE } from './movements/bridge.ts';
import { BUTTOCK_SQUEEZE } from './movements/buttock-squeeze.ts';
import { CALF_STRETCH } from './movements/calf-stretch.ts';
import { CHAIR_PUSH_UP } from './movements/chair-push-up.ts';
import { DEEP_BREATHING } from './movements/deep-breathing.ts';
import { HEEL_ON_A_ROLL } from './movements/heel-on-a-roll.ts';
import { HEEL_PRESS } from './movements/heel-press.ts';
import { HEEL_RAISE } from './movements/heel-raise.ts';
import { HEEL_SLIDE } from './movements/heel-slide.ts';
import { HELPED_KNEE_BEND } from './movements/helped-knee-bend.ts';
import { LOW_STEP_UP } from './movements/low-step-up.ts';
import { LYING_LEG_SLIDE } from './movements/lying-leg-slide.ts';
import { LYING_THIGH_STRETCH } from './movements/lying-thigh-stretch.ts';
import { PRONE_KNEE_STRAIGHTENING } from './movements/prone-knee-straightening.ts';
import { QUAD_SET } from './movements/quad-set.ts';
import { SEATED_HAMSTRING_STRETCH } from './movements/seated-hamstring-stretch.ts';
import { SEATED_KNEE_BEND } from './movements/seated-knee-bend.ts';
import { SEATED_KNEE_EXTENSION } from './movements/seated-knee-extension.ts';
import { SHORT_ARC_QUAD } from './movements/short-arc-quad.ts';
import { SIDE_LEG_LIFT } from './movements/side-leg-lift.ts';
import { SINGLE_LEG_SIT_TO_STAND } from './movements/single-leg-sit-to-stand.ts';
import { SIT_TO_STAND, SIT_TO_STAND_WITH_HANDS } from './movements/sit-to-stand.ts';
import { SMALL_KNEE_BEND } from './movements/small-knee-bend.ts';
import { STANDING_HEEL_LIFT, STANDING_LEG_BACK, STANDING_SIDE_LEG_LIFT } from './movements/standing-leg.ts';
import { STEP_DOWN } from './movements/step-down.ts';
import { STRAIGHT_LEG_RAISE } from './movements/straight-leg-raise.ts';
import { STRAP_HAMSTRING_STRETCH } from './movements/strap-hamstring-stretch.ts';
import { STRAP_HEEL_SLIDE } from './movements/strap-heel-slide.ts';
import { WALKING } from './movements/walking.ts';
import { WALL_SIT } from './movements/wall-sit.ts';
import type { Movement } from './movements/movement.ts';

export const MOVEMENTS: Readonly<Record<string, Movement>> = {
  'ankle-pumps': ANKLE_PUMPS,
  'band-knee-straightening': BAND_KNEE_STRAIGHTENING,
  'bridge': BRIDGE,
  'buttock-squeeze': BUTTOCK_SQUEEZE,
  'calf-stretch': CALF_STRETCH,
  'chair-push-up': CHAIR_PUSH_UP,
  'deep-breathing': DEEP_BREATHING,
  'feet-together-stand': FEET_TOGETHER_STAND,
  'heel-on-a-roll': HEEL_ON_A_ROLL,
  'heel-press': HEEL_PRESS,
  'heel-raise': HEEL_RAISE,
  'heel-slide': HEEL_SLIDE,
  'helped-knee-bend': HELPED_KNEE_BEND,
  'low-step-up': LOW_STEP_UP,
  'lying-leg-slide': LYING_LEG_SLIDE,
  'lying-thigh-stretch': LYING_THIGH_STRETCH,
  'one-foot-in-front': ONE_FOOT_IN_FRONT,
  'prone-knee-straightening': PRONE_KNEE_STRAIGHTENING,
  'quad-set': QUAD_SET,
  'seated-hamstring-stretch': SEATED_HAMSTRING_STRETCH,
  'seated-knee-bend': SEATED_KNEE_BEND,
  'seated-knee-extension': SEATED_KNEE_EXTENSION,
  'short-arc-quad': SHORT_ARC_QUAD,
  'side-leg-lift': SIDE_LEG_LIFT,
  'single-leg-sit-to-stand': SINGLE_LEG_SIT_TO_STAND,
  'sit-to-stand': SIT_TO_STAND,
  'sit-to-stand-with-hands': SIT_TO_STAND_WITH_HANDS,
  'small-knee-bend': SMALL_KNEE_BEND,
  'standing-heel-lift': STANDING_HEEL_LIFT,
  'standing-leg-back': STANDING_LEG_BACK,
  'standing-side-leg-lift': STANDING_SIDE_LEG_LIFT,
  'step-down': STEP_DOWN,
  'straight-leg-raise': STRAIGHT_LEG_RAISE,
  'strap-hamstring-stretch': STRAP_HAMSTRING_STRETCH,
  'strap-heel-slide': STRAP_HEEL_SLIDE,
  'walking': WALKING,
  'wall-sit': WALL_SIT,
  'weight-shift': WEIGHT_SHIFT,
};
