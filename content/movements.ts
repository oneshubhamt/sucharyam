/**
 * The movements as they are written (PLAN §10), by the names exercises give them. The app never reads them:
 * after a change, `npm run figure:movements` works them out on each person for it. They are drafts, from
 * docs/PREHAB_DRAFT.md; every angle and hold is for a physiotherapist to check.
 */

import { ANKLE_PUMPS } from './movements/ankle-pumps.ts';
import { FEET_TOGETHER_STAND, ONE_FOOT_IN_FRONT, WEIGHT_SHIFT } from './movements/balance.ts';
import { BRIDGE } from './movements/bridge.ts';
import { CALF_STRETCH } from './movements/calf-stretch.ts';
import { HEEL_RAISE } from './movements/heel-raise.ts';
import { HEEL_SLIDE } from './movements/heel-slide.ts';
import type { Movement } from './movements/movement.ts';
import { QUAD_SET } from './movements/quad-set.ts';
import { SEATED_KNEE_BEND } from './movements/seated-knee-bend.ts';
import { SEATED_KNEE_EXTENSION } from './movements/seated-knee-extension.ts';
import { SEATED_HAMSTRING_STRETCH } from './movements/seated-hamstring-stretch.ts';
import { SHORT_ARC_QUAD } from './movements/short-arc-quad.ts';
import { SIDE_LEG_LIFT } from './movements/side-leg-lift.ts';
import { SIT_TO_STAND, SIT_TO_STAND_WITH_HANDS } from './movements/sit-to-stand.ts';
import { STRAIGHT_LEG_RAISE } from './movements/straight-leg-raise.ts';
import { WALKING } from './movements/walking.ts';

export const MOVEMENTS: Readonly<Record<string, Movement>> = {
  'ankle-pumps': ANKLE_PUMPS,
  'bridge': BRIDGE,
  'calf-stretch': CALF_STRETCH,
  'feet-together-stand': FEET_TOGETHER_STAND,
  'heel-raise': HEEL_RAISE,
  'heel-slide': HEEL_SLIDE,
  'one-foot-in-front': ONE_FOOT_IN_FRONT,
  'quad-set': QUAD_SET,
  'seated-knee-bend': SEATED_KNEE_BEND,
  'seated-knee-extension': SEATED_KNEE_EXTENSION,
  'seated-hamstring-stretch': SEATED_HAMSTRING_STRETCH,
  'short-arc-quad': SHORT_ARC_QUAD,
  'side-leg-lift': SIDE_LEG_LIFT,
  'sit-to-stand': SIT_TO_STAND,
  'sit-to-stand-with-hands': SIT_TO_STAND_WITH_HANDS,
  'straight-leg-raise': STRAIGHT_LEG_RAISE,
  'walking': WALKING,
  'weight-shift': WEIGHT_SHIFT,
};
