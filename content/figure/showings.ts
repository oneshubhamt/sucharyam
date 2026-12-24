/**
 * The movements the figure can do (PLAN §10), by the name exercises give them, and where the browser finds each as
 * each person does it: moving, and in still pictures. Written by `npm run figure:movements`. As with `files.ts`, only the app's bundler can read
 * these imports.
 */

import type { PersonId } from '../../source/domain/figure-person.ts';
import anklePumpsFemale from './showings/ankle-pumps/female.json';
import anklePumpsFemaleStill from './pictures/ankle-pumps/female.webp';
import anklePumpsMale from './showings/ankle-pumps/male.json';
import anklePumpsMaleStill from './pictures/ankle-pumps/male.webp';
import anklePumpsFemaleOlder from './showings/ankle-pumps/female-older.json';
import anklePumpsFemaleOlderStill from './pictures/ankle-pumps/female-older.webp';
import anklePumpsMaleOlder from './showings/ankle-pumps/male-older.json';
import anklePumpsMaleOlderStill from './pictures/ankle-pumps/male-older.webp';
import bridgeFemale from './showings/bridge/female.json';
import bridgeFemaleStill from './pictures/bridge/female.webp';
import bridgeMale from './showings/bridge/male.json';
import bridgeMaleStill from './pictures/bridge/male.webp';
import bridgeFemaleOlder from './showings/bridge/female-older.json';
import bridgeFemaleOlderStill from './pictures/bridge/female-older.webp';
import bridgeMaleOlder from './showings/bridge/male-older.json';
import bridgeMaleOlderStill from './pictures/bridge/male-older.webp';
import calfStretchFemale from './showings/calf-stretch/female.json';
import calfStretchFemaleStill from './pictures/calf-stretch/female.webp';
import calfStretchMale from './showings/calf-stretch/male.json';
import calfStretchMaleStill from './pictures/calf-stretch/male.webp';
import calfStretchFemaleOlder from './showings/calf-stretch/female-older.json';
import calfStretchFemaleOlderStill from './pictures/calf-stretch/female-older.webp';
import calfStretchMaleOlder from './showings/calf-stretch/male-older.json';
import calfStretchMaleOlderStill from './pictures/calf-stretch/male-older.webp';
import feetTogetherStandFemale from './showings/feet-together-stand/female.json';
import feetTogetherStandFemaleStill from './pictures/feet-together-stand/female.webp';
import feetTogetherStandMale from './showings/feet-together-stand/male.json';
import feetTogetherStandMaleStill from './pictures/feet-together-stand/male.webp';
import feetTogetherStandFemaleOlder from './showings/feet-together-stand/female-older.json';
import feetTogetherStandFemaleOlderStill from './pictures/feet-together-stand/female-older.webp';
import feetTogetherStandMaleOlder from './showings/feet-together-stand/male-older.json';
import feetTogetherStandMaleOlderStill from './pictures/feet-together-stand/male-older.webp';
import heelRaiseFemale from './showings/heel-raise/female.json';
import heelRaiseFemaleStill from './pictures/heel-raise/female.webp';
import heelRaiseMale from './showings/heel-raise/male.json';
import heelRaiseMaleStill from './pictures/heel-raise/male.webp';
import heelRaiseFemaleOlder from './showings/heel-raise/female-older.json';
import heelRaiseFemaleOlderStill from './pictures/heel-raise/female-older.webp';
import heelRaiseMaleOlder from './showings/heel-raise/male-older.json';
import heelRaiseMaleOlderStill from './pictures/heel-raise/male-older.webp';
import heelSlideFemale from './showings/heel-slide/female.json';
import heelSlideFemaleStill from './pictures/heel-slide/female.webp';
import heelSlideMale from './showings/heel-slide/male.json';
import heelSlideMaleStill from './pictures/heel-slide/male.webp';
import heelSlideFemaleOlder from './showings/heel-slide/female-older.json';
import heelSlideFemaleOlderStill from './pictures/heel-slide/female-older.webp';
import heelSlideMaleOlder from './showings/heel-slide/male-older.json';
import heelSlideMaleOlderStill from './pictures/heel-slide/male-older.webp';
import oneFootInFrontFemale from './showings/one-foot-in-front/female.json';
import oneFootInFrontFemaleStill from './pictures/one-foot-in-front/female.webp';
import oneFootInFrontMale from './showings/one-foot-in-front/male.json';
import oneFootInFrontMaleStill from './pictures/one-foot-in-front/male.webp';
import oneFootInFrontFemaleOlder from './showings/one-foot-in-front/female-older.json';
import oneFootInFrontFemaleOlderStill from './pictures/one-foot-in-front/female-older.webp';
import oneFootInFrontMaleOlder from './showings/one-foot-in-front/male-older.json';
import oneFootInFrontMaleOlderStill from './pictures/one-foot-in-front/male-older.webp';
import quadSetFemale from './showings/quad-set/female.json';
import quadSetFemaleStill from './pictures/quad-set/female.webp';
import quadSetMale from './showings/quad-set/male.json';
import quadSetMaleStill from './pictures/quad-set/male.webp';
import quadSetFemaleOlder from './showings/quad-set/female-older.json';
import quadSetFemaleOlderStill from './pictures/quad-set/female-older.webp';
import quadSetMaleOlder from './showings/quad-set/male-older.json';
import quadSetMaleOlderStill from './pictures/quad-set/male-older.webp';
import seatedHamstringStretchFemale from './showings/seated-hamstring-stretch/female.json';
import seatedHamstringStretchFemaleStill from './pictures/seated-hamstring-stretch/female.webp';
import seatedHamstringStretchMale from './showings/seated-hamstring-stretch/male.json';
import seatedHamstringStretchMaleStill from './pictures/seated-hamstring-stretch/male.webp';
import seatedHamstringStretchFemaleOlder from './showings/seated-hamstring-stretch/female-older.json';
import seatedHamstringStretchFemaleOlderStill from './pictures/seated-hamstring-stretch/female-older.webp';
import seatedHamstringStretchMaleOlder from './showings/seated-hamstring-stretch/male-older.json';
import seatedHamstringStretchMaleOlderStill from './pictures/seated-hamstring-stretch/male-older.webp';
import seatedKneeBendFemale from './showings/seated-knee-bend/female.json';
import seatedKneeBendFemaleStill from './pictures/seated-knee-bend/female.webp';
import seatedKneeBendMale from './showings/seated-knee-bend/male.json';
import seatedKneeBendMaleStill from './pictures/seated-knee-bend/male.webp';
import seatedKneeBendFemaleOlder from './showings/seated-knee-bend/female-older.json';
import seatedKneeBendFemaleOlderStill from './pictures/seated-knee-bend/female-older.webp';
import seatedKneeBendMaleOlder from './showings/seated-knee-bend/male-older.json';
import seatedKneeBendMaleOlderStill from './pictures/seated-knee-bend/male-older.webp';
import seatedKneeExtensionFemale from './showings/seated-knee-extension/female.json';
import seatedKneeExtensionFemaleStill from './pictures/seated-knee-extension/female.webp';
import seatedKneeExtensionMale from './showings/seated-knee-extension/male.json';
import seatedKneeExtensionMaleStill from './pictures/seated-knee-extension/male.webp';
import seatedKneeExtensionFemaleOlder from './showings/seated-knee-extension/female-older.json';
import seatedKneeExtensionFemaleOlderStill from './pictures/seated-knee-extension/female-older.webp';
import seatedKneeExtensionMaleOlder from './showings/seated-knee-extension/male-older.json';
import seatedKneeExtensionMaleOlderStill from './pictures/seated-knee-extension/male-older.webp';
import shortArcQuadFemale from './showings/short-arc-quad/female.json';
import shortArcQuadFemaleStill from './pictures/short-arc-quad/female.webp';
import shortArcQuadMale from './showings/short-arc-quad/male.json';
import shortArcQuadMaleStill from './pictures/short-arc-quad/male.webp';
import shortArcQuadFemaleOlder from './showings/short-arc-quad/female-older.json';
import shortArcQuadFemaleOlderStill from './pictures/short-arc-quad/female-older.webp';
import shortArcQuadMaleOlder from './showings/short-arc-quad/male-older.json';
import shortArcQuadMaleOlderStill from './pictures/short-arc-quad/male-older.webp';
import sideLegLiftFemale from './showings/side-leg-lift/female.json';
import sideLegLiftFemaleStill from './pictures/side-leg-lift/female.webp';
import sideLegLiftMale from './showings/side-leg-lift/male.json';
import sideLegLiftMaleStill from './pictures/side-leg-lift/male.webp';
import sideLegLiftFemaleOlder from './showings/side-leg-lift/female-older.json';
import sideLegLiftFemaleOlderStill from './pictures/side-leg-lift/female-older.webp';
import sideLegLiftMaleOlder from './showings/side-leg-lift/male-older.json';
import sideLegLiftMaleOlderStill from './pictures/side-leg-lift/male-older.webp';
import sitToStandFemale from './showings/sit-to-stand/female.json';
import sitToStandFemaleStill from './pictures/sit-to-stand/female.webp';
import sitToStandMale from './showings/sit-to-stand/male.json';
import sitToStandMaleStill from './pictures/sit-to-stand/male.webp';
import sitToStandFemaleOlder from './showings/sit-to-stand/female-older.json';
import sitToStandFemaleOlderStill from './pictures/sit-to-stand/female-older.webp';
import sitToStandMaleOlder from './showings/sit-to-stand/male-older.json';
import sitToStandMaleOlderStill from './pictures/sit-to-stand/male-older.webp';
import sitToStandWithHandsFemale from './showings/sit-to-stand-with-hands/female.json';
import sitToStandWithHandsFemaleStill from './pictures/sit-to-stand-with-hands/female.webp';
import sitToStandWithHandsMale from './showings/sit-to-stand-with-hands/male.json';
import sitToStandWithHandsMaleStill from './pictures/sit-to-stand-with-hands/male.webp';
import sitToStandWithHandsFemaleOlder from './showings/sit-to-stand-with-hands/female-older.json';
import sitToStandWithHandsFemaleOlderStill from './pictures/sit-to-stand-with-hands/female-older.webp';
import sitToStandWithHandsMaleOlder from './showings/sit-to-stand-with-hands/male-older.json';
import sitToStandWithHandsMaleOlderStill from './pictures/sit-to-stand-with-hands/male-older.webp';
import straightLegRaiseFemale from './showings/straight-leg-raise/female.json';
import straightLegRaiseFemaleStill from './pictures/straight-leg-raise/female.webp';
import straightLegRaiseMale from './showings/straight-leg-raise/male.json';
import straightLegRaiseMaleStill from './pictures/straight-leg-raise/male.webp';
import straightLegRaiseFemaleOlder from './showings/straight-leg-raise/female-older.json';
import straightLegRaiseFemaleOlderStill from './pictures/straight-leg-raise/female-older.webp';
import straightLegRaiseMaleOlder from './showings/straight-leg-raise/male-older.json';
import straightLegRaiseMaleOlderStill from './pictures/straight-leg-raise/male-older.webp';
import walkingFemale from './showings/walking/female.json';
import walkingFemaleStill from './pictures/walking/female.webp';
import walkingMale from './showings/walking/male.json';
import walkingMaleStill from './pictures/walking/male.webp';
import walkingFemaleOlder from './showings/walking/female-older.json';
import walkingFemaleOlderStill from './pictures/walking/female-older.webp';
import walkingMaleOlder from './showings/walking/male-older.json';
import walkingMaleOlderStill from './pictures/walking/male-older.webp';
import weightShiftFemale from './showings/weight-shift/female.json';
import weightShiftFemaleStill from './pictures/weight-shift/female.webp';
import weightShiftMale from './showings/weight-shift/male.json';
import weightShiftMaleStill from './pictures/weight-shift/male.webp';
import weightShiftFemaleOlder from './showings/weight-shift/female-older.json';
import weightShiftFemaleOlderStill from './pictures/weight-shift/female-older.webp';
import weightShiftMaleOlder from './showings/weight-shift/male-older.json';
import weightShiftMaleOlderStill from './pictures/weight-shift/male-older.webp';

export const SHOWINGS: Readonly<Record<string, Readonly<Record<PersonId, { readonly moving: string; readonly still: string }>>>> = {
  'ankle-pumps': {
    'female': { moving: anklePumpsFemale, still: anklePumpsFemaleStill },
    'male': { moving: anklePumpsMale, still: anklePumpsMaleStill },
    'female-older': { moving: anklePumpsFemaleOlder, still: anklePumpsFemaleOlderStill },
    'male-older': { moving: anklePumpsMaleOlder, still: anklePumpsMaleOlderStill },
  },
  'bridge': {
    'female': { moving: bridgeFemale, still: bridgeFemaleStill },
    'male': { moving: bridgeMale, still: bridgeMaleStill },
    'female-older': { moving: bridgeFemaleOlder, still: bridgeFemaleOlderStill },
    'male-older': { moving: bridgeMaleOlder, still: bridgeMaleOlderStill },
  },
  'calf-stretch': {
    'female': { moving: calfStretchFemale, still: calfStretchFemaleStill },
    'male': { moving: calfStretchMale, still: calfStretchMaleStill },
    'female-older': { moving: calfStretchFemaleOlder, still: calfStretchFemaleOlderStill },
    'male-older': { moving: calfStretchMaleOlder, still: calfStretchMaleOlderStill },
  },
  'feet-together-stand': {
    'female': { moving: feetTogetherStandFemale, still: feetTogetherStandFemaleStill },
    'male': { moving: feetTogetherStandMale, still: feetTogetherStandMaleStill },
    'female-older': { moving: feetTogetherStandFemaleOlder, still: feetTogetherStandFemaleOlderStill },
    'male-older': { moving: feetTogetherStandMaleOlder, still: feetTogetherStandMaleOlderStill },
  },
  'heel-raise': {
    'female': { moving: heelRaiseFemale, still: heelRaiseFemaleStill },
    'male': { moving: heelRaiseMale, still: heelRaiseMaleStill },
    'female-older': { moving: heelRaiseFemaleOlder, still: heelRaiseFemaleOlderStill },
    'male-older': { moving: heelRaiseMaleOlder, still: heelRaiseMaleOlderStill },
  },
  'heel-slide': {
    'female': { moving: heelSlideFemale, still: heelSlideFemaleStill },
    'male': { moving: heelSlideMale, still: heelSlideMaleStill },
    'female-older': { moving: heelSlideFemaleOlder, still: heelSlideFemaleOlderStill },
    'male-older': { moving: heelSlideMaleOlder, still: heelSlideMaleOlderStill },
  },
  'one-foot-in-front': {
    'female': { moving: oneFootInFrontFemale, still: oneFootInFrontFemaleStill },
    'male': { moving: oneFootInFrontMale, still: oneFootInFrontMaleStill },
    'female-older': { moving: oneFootInFrontFemaleOlder, still: oneFootInFrontFemaleOlderStill },
    'male-older': { moving: oneFootInFrontMaleOlder, still: oneFootInFrontMaleOlderStill },
  },
  'quad-set': {
    'female': { moving: quadSetFemale, still: quadSetFemaleStill },
    'male': { moving: quadSetMale, still: quadSetMaleStill },
    'female-older': { moving: quadSetFemaleOlder, still: quadSetFemaleOlderStill },
    'male-older': { moving: quadSetMaleOlder, still: quadSetMaleOlderStill },
  },
  'seated-hamstring-stretch': {
    'female': { moving: seatedHamstringStretchFemale, still: seatedHamstringStretchFemaleStill },
    'male': { moving: seatedHamstringStretchMale, still: seatedHamstringStretchMaleStill },
    'female-older': { moving: seatedHamstringStretchFemaleOlder, still: seatedHamstringStretchFemaleOlderStill },
    'male-older': { moving: seatedHamstringStretchMaleOlder, still: seatedHamstringStretchMaleOlderStill },
  },
  'seated-knee-bend': {
    'female': { moving: seatedKneeBendFemale, still: seatedKneeBendFemaleStill },
    'male': { moving: seatedKneeBendMale, still: seatedKneeBendMaleStill },
    'female-older': { moving: seatedKneeBendFemaleOlder, still: seatedKneeBendFemaleOlderStill },
    'male-older': { moving: seatedKneeBendMaleOlder, still: seatedKneeBendMaleOlderStill },
  },
  'seated-knee-extension': {
    'female': { moving: seatedKneeExtensionFemale, still: seatedKneeExtensionFemaleStill },
    'male': { moving: seatedKneeExtensionMale, still: seatedKneeExtensionMaleStill },
    'female-older': { moving: seatedKneeExtensionFemaleOlder, still: seatedKneeExtensionFemaleOlderStill },
    'male-older': { moving: seatedKneeExtensionMaleOlder, still: seatedKneeExtensionMaleOlderStill },
  },
  'short-arc-quad': {
    'female': { moving: shortArcQuadFemale, still: shortArcQuadFemaleStill },
    'male': { moving: shortArcQuadMale, still: shortArcQuadMaleStill },
    'female-older': { moving: shortArcQuadFemaleOlder, still: shortArcQuadFemaleOlderStill },
    'male-older': { moving: shortArcQuadMaleOlder, still: shortArcQuadMaleOlderStill },
  },
  'side-leg-lift': {
    'female': { moving: sideLegLiftFemale, still: sideLegLiftFemaleStill },
    'male': { moving: sideLegLiftMale, still: sideLegLiftMaleStill },
    'female-older': { moving: sideLegLiftFemaleOlder, still: sideLegLiftFemaleOlderStill },
    'male-older': { moving: sideLegLiftMaleOlder, still: sideLegLiftMaleOlderStill },
  },
  'sit-to-stand': {
    'female': { moving: sitToStandFemale, still: sitToStandFemaleStill },
    'male': { moving: sitToStandMale, still: sitToStandMaleStill },
    'female-older': { moving: sitToStandFemaleOlder, still: sitToStandFemaleOlderStill },
    'male-older': { moving: sitToStandMaleOlder, still: sitToStandMaleOlderStill },
  },
  'sit-to-stand-with-hands': {
    'female': { moving: sitToStandWithHandsFemale, still: sitToStandWithHandsFemaleStill },
    'male': { moving: sitToStandWithHandsMale, still: sitToStandWithHandsMaleStill },
    'female-older': { moving: sitToStandWithHandsFemaleOlder, still: sitToStandWithHandsFemaleOlderStill },
    'male-older': { moving: sitToStandWithHandsMaleOlder, still: sitToStandWithHandsMaleOlderStill },
  },
  'straight-leg-raise': {
    'female': { moving: straightLegRaiseFemale, still: straightLegRaiseFemaleStill },
    'male': { moving: straightLegRaiseMale, still: straightLegRaiseMaleStill },
    'female-older': { moving: straightLegRaiseFemaleOlder, still: straightLegRaiseFemaleOlderStill },
    'male-older': { moving: straightLegRaiseMaleOlder, still: straightLegRaiseMaleOlderStill },
  },
  'walking': {
    'female': { moving: walkingFemale, still: walkingFemaleStill },
    'male': { moving: walkingMale, still: walkingMaleStill },
    'female-older': { moving: walkingFemaleOlder, still: walkingFemaleOlderStill },
    'male-older': { moving: walkingMaleOlder, still: walkingMaleOlderStill },
  },
  'weight-shift': {
    'female': { moving: weightShiftFemale, still: weightShiftFemaleStill },
    'male': { moving: weightShiftMale, still: weightShiftMaleStill },
    'female-older': { moving: weightShiftFemaleOlder, still: weightShiftFemaleOlderStill },
    'male-older': { moving: weightShiftMaleOlder, still: weightShiftMaleOlderStill },
  },
};
