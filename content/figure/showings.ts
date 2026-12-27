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
import bandKneeStraighteningFemale from './showings/band-knee-straightening/female.json';
import bandKneeStraighteningFemaleStill from './pictures/band-knee-straightening/female.webp';
import bandKneeStraighteningMale from './showings/band-knee-straightening/male.json';
import bandKneeStraighteningMaleStill from './pictures/band-knee-straightening/male.webp';
import bandKneeStraighteningFemaleOlder from './showings/band-knee-straightening/female-older.json';
import bandKneeStraighteningFemaleOlderStill from './pictures/band-knee-straightening/female-older.webp';
import bandKneeStraighteningMaleOlder from './showings/band-knee-straightening/male-older.json';
import bandKneeStraighteningMaleOlderStill from './pictures/band-knee-straightening/male-older.webp';
import bridgeFemale from './showings/bridge/female.json';
import bridgeFemaleStill from './pictures/bridge/female.webp';
import bridgeMale from './showings/bridge/male.json';
import bridgeMaleStill from './pictures/bridge/male.webp';
import bridgeFemaleOlder from './showings/bridge/female-older.json';
import bridgeFemaleOlderStill from './pictures/bridge/female-older.webp';
import bridgeMaleOlder from './showings/bridge/male-older.json';
import bridgeMaleOlderStill from './pictures/bridge/male-older.webp';
import buttockSqueezeFemale from './showings/buttock-squeeze/female.json';
import buttockSqueezeFemaleStill from './pictures/buttock-squeeze/female.webp';
import buttockSqueezeMale from './showings/buttock-squeeze/male.json';
import buttockSqueezeMaleStill from './pictures/buttock-squeeze/male.webp';
import buttockSqueezeFemaleOlder from './showings/buttock-squeeze/female-older.json';
import buttockSqueezeFemaleOlderStill from './pictures/buttock-squeeze/female-older.webp';
import buttockSqueezeMaleOlder from './showings/buttock-squeeze/male-older.json';
import buttockSqueezeMaleOlderStill from './pictures/buttock-squeeze/male-older.webp';
import calfStretchFemale from './showings/calf-stretch/female.json';
import calfStretchFemaleStill from './pictures/calf-stretch/female.webp';
import calfStretchMale from './showings/calf-stretch/male.json';
import calfStretchMaleStill from './pictures/calf-stretch/male.webp';
import calfStretchFemaleOlder from './showings/calf-stretch/female-older.json';
import calfStretchFemaleOlderStill from './pictures/calf-stretch/female-older.webp';
import calfStretchMaleOlder from './showings/calf-stretch/male-older.json';
import calfStretchMaleOlderStill from './pictures/calf-stretch/male-older.webp';
import chairPushUpFemale from './showings/chair-push-up/female.json';
import chairPushUpFemaleStill from './pictures/chair-push-up/female.webp';
import chairPushUpMale from './showings/chair-push-up/male.json';
import chairPushUpMaleStill from './pictures/chair-push-up/male.webp';
import chairPushUpFemaleOlder from './showings/chair-push-up/female-older.json';
import chairPushUpFemaleOlderStill from './pictures/chair-push-up/female-older.webp';
import chairPushUpMaleOlder from './showings/chair-push-up/male-older.json';
import chairPushUpMaleOlderStill from './pictures/chair-push-up/male-older.webp';
import deepBreathingFemale from './showings/deep-breathing/female.json';
import deepBreathingFemaleStill from './pictures/deep-breathing/female.webp';
import deepBreathingMale from './showings/deep-breathing/male.json';
import deepBreathingMaleStill from './pictures/deep-breathing/male.webp';
import deepBreathingFemaleOlder from './showings/deep-breathing/female-older.json';
import deepBreathingFemaleOlderStill from './pictures/deep-breathing/female-older.webp';
import deepBreathingMaleOlder from './showings/deep-breathing/male-older.json';
import deepBreathingMaleOlderStill from './pictures/deep-breathing/male-older.webp';
import feetTogetherStandFemale from './showings/feet-together-stand/female.json';
import feetTogetherStandFemaleStill from './pictures/feet-together-stand/female.webp';
import feetTogetherStandMale from './showings/feet-together-stand/male.json';
import feetTogetherStandMaleStill from './pictures/feet-together-stand/male.webp';
import feetTogetherStandFemaleOlder from './showings/feet-together-stand/female-older.json';
import feetTogetherStandFemaleOlderStill from './pictures/feet-together-stand/female-older.webp';
import feetTogetherStandMaleOlder from './showings/feet-together-stand/male-older.json';
import feetTogetherStandMaleOlderStill from './pictures/feet-together-stand/male-older.webp';
import heelOnARollFemale from './showings/heel-on-a-roll/female.json';
import heelOnARollFemaleStill from './pictures/heel-on-a-roll/female.webp';
import heelOnARollMale from './showings/heel-on-a-roll/male.json';
import heelOnARollMaleStill from './pictures/heel-on-a-roll/male.webp';
import heelOnARollFemaleOlder from './showings/heel-on-a-roll/female-older.json';
import heelOnARollFemaleOlderStill from './pictures/heel-on-a-roll/female-older.webp';
import heelOnARollMaleOlder from './showings/heel-on-a-roll/male-older.json';
import heelOnARollMaleOlderStill from './pictures/heel-on-a-roll/male-older.webp';
import heelPressFemale from './showings/heel-press/female.json';
import heelPressFemaleStill from './pictures/heel-press/female.webp';
import heelPressMale from './showings/heel-press/male.json';
import heelPressMaleStill from './pictures/heel-press/male.webp';
import heelPressFemaleOlder from './showings/heel-press/female-older.json';
import heelPressFemaleOlderStill from './pictures/heel-press/female-older.webp';
import heelPressMaleOlder from './showings/heel-press/male-older.json';
import heelPressMaleOlderStill from './pictures/heel-press/male-older.webp';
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
import helpedKneeBendFemale from './showings/helped-knee-bend/female.json';
import helpedKneeBendFemaleStill from './pictures/helped-knee-bend/female.webp';
import helpedKneeBendMale from './showings/helped-knee-bend/male.json';
import helpedKneeBendMaleStill from './pictures/helped-knee-bend/male.webp';
import helpedKneeBendFemaleOlder from './showings/helped-knee-bend/female-older.json';
import helpedKneeBendFemaleOlderStill from './pictures/helped-knee-bend/female-older.webp';
import helpedKneeBendMaleOlder from './showings/helped-knee-bend/male-older.json';
import helpedKneeBendMaleOlderStill from './pictures/helped-knee-bend/male-older.webp';
import lowStepUpFemale from './showings/low-step-up/female.json';
import lowStepUpFemaleStill from './pictures/low-step-up/female.webp';
import lowStepUpMale from './showings/low-step-up/male.json';
import lowStepUpMaleStill from './pictures/low-step-up/male.webp';
import lowStepUpFemaleOlder from './showings/low-step-up/female-older.json';
import lowStepUpFemaleOlderStill from './pictures/low-step-up/female-older.webp';
import lowStepUpMaleOlder from './showings/low-step-up/male-older.json';
import lowStepUpMaleOlderStill from './pictures/low-step-up/male-older.webp';
import lyingLegSlideFemale from './showings/lying-leg-slide/female.json';
import lyingLegSlideFemaleStill from './pictures/lying-leg-slide/female.webp';
import lyingLegSlideMale from './showings/lying-leg-slide/male.json';
import lyingLegSlideMaleStill from './pictures/lying-leg-slide/male.webp';
import lyingLegSlideFemaleOlder from './showings/lying-leg-slide/female-older.json';
import lyingLegSlideFemaleOlderStill from './pictures/lying-leg-slide/female-older.webp';
import lyingLegSlideMaleOlder from './showings/lying-leg-slide/male-older.json';
import lyingLegSlideMaleOlderStill from './pictures/lying-leg-slide/male-older.webp';
import lyingThighStretchFemale from './showings/lying-thigh-stretch/female.json';
import lyingThighStretchFemaleStill from './pictures/lying-thigh-stretch/female.webp';
import lyingThighStretchMale from './showings/lying-thigh-stretch/male.json';
import lyingThighStretchMaleStill from './pictures/lying-thigh-stretch/male.webp';
import lyingThighStretchFemaleOlder from './showings/lying-thigh-stretch/female-older.json';
import lyingThighStretchFemaleOlderStill from './pictures/lying-thigh-stretch/female-older.webp';
import lyingThighStretchMaleOlder from './showings/lying-thigh-stretch/male-older.json';
import lyingThighStretchMaleOlderStill from './pictures/lying-thigh-stretch/male-older.webp';
import oneFootInFrontFemale from './showings/one-foot-in-front/female.json';
import oneFootInFrontFemaleStill from './pictures/one-foot-in-front/female.webp';
import oneFootInFrontMale from './showings/one-foot-in-front/male.json';
import oneFootInFrontMaleStill from './pictures/one-foot-in-front/male.webp';
import oneFootInFrontFemaleOlder from './showings/one-foot-in-front/female-older.json';
import oneFootInFrontFemaleOlderStill from './pictures/one-foot-in-front/female-older.webp';
import oneFootInFrontMaleOlder from './showings/one-foot-in-front/male-older.json';
import oneFootInFrontMaleOlderStill from './pictures/one-foot-in-front/male-older.webp';
import proneKneeStraighteningFemale from './showings/prone-knee-straightening/female.json';
import proneKneeStraighteningFemaleStill from './pictures/prone-knee-straightening/female.webp';
import proneKneeStraighteningMale from './showings/prone-knee-straightening/male.json';
import proneKneeStraighteningMaleStill from './pictures/prone-knee-straightening/male.webp';
import proneKneeStraighteningFemaleOlder from './showings/prone-knee-straightening/female-older.json';
import proneKneeStraighteningFemaleOlderStill from './pictures/prone-knee-straightening/female-older.webp';
import proneKneeStraighteningMaleOlder from './showings/prone-knee-straightening/male-older.json';
import proneKneeStraighteningMaleOlderStill from './pictures/prone-knee-straightening/male-older.webp';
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
import singleLegSitToStandFemale from './showings/single-leg-sit-to-stand/female.json';
import singleLegSitToStandFemaleStill from './pictures/single-leg-sit-to-stand/female.webp';
import singleLegSitToStandMale from './showings/single-leg-sit-to-stand/male.json';
import singleLegSitToStandMaleStill from './pictures/single-leg-sit-to-stand/male.webp';
import singleLegSitToStandFemaleOlder from './showings/single-leg-sit-to-stand/female-older.json';
import singleLegSitToStandFemaleOlderStill from './pictures/single-leg-sit-to-stand/female-older.webp';
import singleLegSitToStandMaleOlder from './showings/single-leg-sit-to-stand/male-older.json';
import singleLegSitToStandMaleOlderStill from './pictures/single-leg-sit-to-stand/male-older.webp';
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
import smallKneeBendFemale from './showings/small-knee-bend/female.json';
import smallKneeBendFemaleStill from './pictures/small-knee-bend/female.webp';
import smallKneeBendMale from './showings/small-knee-bend/male.json';
import smallKneeBendMaleStill from './pictures/small-knee-bend/male.webp';
import smallKneeBendFemaleOlder from './showings/small-knee-bend/female-older.json';
import smallKneeBendFemaleOlderStill from './pictures/small-knee-bend/female-older.webp';
import smallKneeBendMaleOlder from './showings/small-knee-bend/male-older.json';
import smallKneeBendMaleOlderStill from './pictures/small-knee-bend/male-older.webp';
import standingHeelLiftFemale from './showings/standing-heel-lift/female.json';
import standingHeelLiftFemaleStill from './pictures/standing-heel-lift/female.webp';
import standingHeelLiftMale from './showings/standing-heel-lift/male.json';
import standingHeelLiftMaleStill from './pictures/standing-heel-lift/male.webp';
import standingHeelLiftFemaleOlder from './showings/standing-heel-lift/female-older.json';
import standingHeelLiftFemaleOlderStill from './pictures/standing-heel-lift/female-older.webp';
import standingHeelLiftMaleOlder from './showings/standing-heel-lift/male-older.json';
import standingHeelLiftMaleOlderStill from './pictures/standing-heel-lift/male-older.webp';
import standingLegBackFemale from './showings/standing-leg-back/female.json';
import standingLegBackFemaleStill from './pictures/standing-leg-back/female.webp';
import standingLegBackMale from './showings/standing-leg-back/male.json';
import standingLegBackMaleStill from './pictures/standing-leg-back/male.webp';
import standingLegBackFemaleOlder from './showings/standing-leg-back/female-older.json';
import standingLegBackFemaleOlderStill from './pictures/standing-leg-back/female-older.webp';
import standingLegBackMaleOlder from './showings/standing-leg-back/male-older.json';
import standingLegBackMaleOlderStill from './pictures/standing-leg-back/male-older.webp';
import standingSideLegLiftFemale from './showings/standing-side-leg-lift/female.json';
import standingSideLegLiftFemaleStill from './pictures/standing-side-leg-lift/female.webp';
import standingSideLegLiftMale from './showings/standing-side-leg-lift/male.json';
import standingSideLegLiftMaleStill from './pictures/standing-side-leg-lift/male.webp';
import standingSideLegLiftFemaleOlder from './showings/standing-side-leg-lift/female-older.json';
import standingSideLegLiftFemaleOlderStill from './pictures/standing-side-leg-lift/female-older.webp';
import standingSideLegLiftMaleOlder from './showings/standing-side-leg-lift/male-older.json';
import standingSideLegLiftMaleOlderStill from './pictures/standing-side-leg-lift/male-older.webp';
import stepDownFemale from './showings/step-down/female.json';
import stepDownFemaleStill from './pictures/step-down/female.webp';
import stepDownMale from './showings/step-down/male.json';
import stepDownMaleStill from './pictures/step-down/male.webp';
import stepDownFemaleOlder from './showings/step-down/female-older.json';
import stepDownFemaleOlderStill from './pictures/step-down/female-older.webp';
import stepDownMaleOlder from './showings/step-down/male-older.json';
import stepDownMaleOlderStill from './pictures/step-down/male-older.webp';
import straightLegRaiseFemale from './showings/straight-leg-raise/female.json';
import straightLegRaiseFemaleStill from './pictures/straight-leg-raise/female.webp';
import straightLegRaiseMale from './showings/straight-leg-raise/male.json';
import straightLegRaiseMaleStill from './pictures/straight-leg-raise/male.webp';
import straightLegRaiseFemaleOlder from './showings/straight-leg-raise/female-older.json';
import straightLegRaiseFemaleOlderStill from './pictures/straight-leg-raise/female-older.webp';
import straightLegRaiseMaleOlder from './showings/straight-leg-raise/male-older.json';
import straightLegRaiseMaleOlderStill from './pictures/straight-leg-raise/male-older.webp';
import strapHamstringStretchFemale from './showings/strap-hamstring-stretch/female.json';
import strapHamstringStretchFemaleStill from './pictures/strap-hamstring-stretch/female.webp';
import strapHamstringStretchMale from './showings/strap-hamstring-stretch/male.json';
import strapHamstringStretchMaleStill from './pictures/strap-hamstring-stretch/male.webp';
import strapHamstringStretchFemaleOlder from './showings/strap-hamstring-stretch/female-older.json';
import strapHamstringStretchFemaleOlderStill from './pictures/strap-hamstring-stretch/female-older.webp';
import strapHamstringStretchMaleOlder from './showings/strap-hamstring-stretch/male-older.json';
import strapHamstringStretchMaleOlderStill from './pictures/strap-hamstring-stretch/male-older.webp';
import strapHeelSlideFemale from './showings/strap-heel-slide/female.json';
import strapHeelSlideFemaleStill from './pictures/strap-heel-slide/female.webp';
import strapHeelSlideMale from './showings/strap-heel-slide/male.json';
import strapHeelSlideMaleStill from './pictures/strap-heel-slide/male.webp';
import strapHeelSlideFemaleOlder from './showings/strap-heel-slide/female-older.json';
import strapHeelSlideFemaleOlderStill from './pictures/strap-heel-slide/female-older.webp';
import strapHeelSlideMaleOlder from './showings/strap-heel-slide/male-older.json';
import strapHeelSlideMaleOlderStill from './pictures/strap-heel-slide/male-older.webp';
import walkingFemale from './showings/walking/female.json';
import walkingFemaleStill from './pictures/walking/female.webp';
import walkingMale from './showings/walking/male.json';
import walkingMaleStill from './pictures/walking/male.webp';
import walkingFemaleOlder from './showings/walking/female-older.json';
import walkingFemaleOlderStill from './pictures/walking/female-older.webp';
import walkingMaleOlder from './showings/walking/male-older.json';
import walkingMaleOlderStill from './pictures/walking/male-older.webp';
import wallSitFemale from './showings/wall-sit/female.json';
import wallSitFemaleStill from './pictures/wall-sit/female.webp';
import wallSitMale from './showings/wall-sit/male.json';
import wallSitMaleStill from './pictures/wall-sit/male.webp';
import wallSitFemaleOlder from './showings/wall-sit/female-older.json';
import wallSitFemaleOlderStill from './pictures/wall-sit/female-older.webp';
import wallSitMaleOlder from './showings/wall-sit/male-older.json';
import wallSitMaleOlderStill from './pictures/wall-sit/male-older.webp';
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
  'band-knee-straightening': {
    'female': { moving: bandKneeStraighteningFemale, still: bandKneeStraighteningFemaleStill },
    'male': { moving: bandKneeStraighteningMale, still: bandKneeStraighteningMaleStill },
    'female-older': { moving: bandKneeStraighteningFemaleOlder, still: bandKneeStraighteningFemaleOlderStill },
    'male-older': { moving: bandKneeStraighteningMaleOlder, still: bandKneeStraighteningMaleOlderStill },
  },
  'bridge': {
    'female': { moving: bridgeFemale, still: bridgeFemaleStill },
    'male': { moving: bridgeMale, still: bridgeMaleStill },
    'female-older': { moving: bridgeFemaleOlder, still: bridgeFemaleOlderStill },
    'male-older': { moving: bridgeMaleOlder, still: bridgeMaleOlderStill },
  },
  'buttock-squeeze': {
    'female': { moving: buttockSqueezeFemale, still: buttockSqueezeFemaleStill },
    'male': { moving: buttockSqueezeMale, still: buttockSqueezeMaleStill },
    'female-older': { moving: buttockSqueezeFemaleOlder, still: buttockSqueezeFemaleOlderStill },
    'male-older': { moving: buttockSqueezeMaleOlder, still: buttockSqueezeMaleOlderStill },
  },
  'calf-stretch': {
    'female': { moving: calfStretchFemale, still: calfStretchFemaleStill },
    'male': { moving: calfStretchMale, still: calfStretchMaleStill },
    'female-older': { moving: calfStretchFemaleOlder, still: calfStretchFemaleOlderStill },
    'male-older': { moving: calfStretchMaleOlder, still: calfStretchMaleOlderStill },
  },
  'chair-push-up': {
    'female': { moving: chairPushUpFemale, still: chairPushUpFemaleStill },
    'male': { moving: chairPushUpMale, still: chairPushUpMaleStill },
    'female-older': { moving: chairPushUpFemaleOlder, still: chairPushUpFemaleOlderStill },
    'male-older': { moving: chairPushUpMaleOlder, still: chairPushUpMaleOlderStill },
  },
  'deep-breathing': {
    'female': { moving: deepBreathingFemale, still: deepBreathingFemaleStill },
    'male': { moving: deepBreathingMale, still: deepBreathingMaleStill },
    'female-older': { moving: deepBreathingFemaleOlder, still: deepBreathingFemaleOlderStill },
    'male-older': { moving: deepBreathingMaleOlder, still: deepBreathingMaleOlderStill },
  },
  'feet-together-stand': {
    'female': { moving: feetTogetherStandFemale, still: feetTogetherStandFemaleStill },
    'male': { moving: feetTogetherStandMale, still: feetTogetherStandMaleStill },
    'female-older': { moving: feetTogetherStandFemaleOlder, still: feetTogetherStandFemaleOlderStill },
    'male-older': { moving: feetTogetherStandMaleOlder, still: feetTogetherStandMaleOlderStill },
  },
  'heel-on-a-roll': {
    'female': { moving: heelOnARollFemale, still: heelOnARollFemaleStill },
    'male': { moving: heelOnARollMale, still: heelOnARollMaleStill },
    'female-older': { moving: heelOnARollFemaleOlder, still: heelOnARollFemaleOlderStill },
    'male-older': { moving: heelOnARollMaleOlder, still: heelOnARollMaleOlderStill },
  },
  'heel-press': {
    'female': { moving: heelPressFemale, still: heelPressFemaleStill },
    'male': { moving: heelPressMale, still: heelPressMaleStill },
    'female-older': { moving: heelPressFemaleOlder, still: heelPressFemaleOlderStill },
    'male-older': { moving: heelPressMaleOlder, still: heelPressMaleOlderStill },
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
  'helped-knee-bend': {
    'female': { moving: helpedKneeBendFemale, still: helpedKneeBendFemaleStill },
    'male': { moving: helpedKneeBendMale, still: helpedKneeBendMaleStill },
    'female-older': { moving: helpedKneeBendFemaleOlder, still: helpedKneeBendFemaleOlderStill },
    'male-older': { moving: helpedKneeBendMaleOlder, still: helpedKneeBendMaleOlderStill },
  },
  'low-step-up': {
    'female': { moving: lowStepUpFemale, still: lowStepUpFemaleStill },
    'male': { moving: lowStepUpMale, still: lowStepUpMaleStill },
    'female-older': { moving: lowStepUpFemaleOlder, still: lowStepUpFemaleOlderStill },
    'male-older': { moving: lowStepUpMaleOlder, still: lowStepUpMaleOlderStill },
  },
  'lying-leg-slide': {
    'female': { moving: lyingLegSlideFemale, still: lyingLegSlideFemaleStill },
    'male': { moving: lyingLegSlideMale, still: lyingLegSlideMaleStill },
    'female-older': { moving: lyingLegSlideFemaleOlder, still: lyingLegSlideFemaleOlderStill },
    'male-older': { moving: lyingLegSlideMaleOlder, still: lyingLegSlideMaleOlderStill },
  },
  'lying-thigh-stretch': {
    'female': { moving: lyingThighStretchFemale, still: lyingThighStretchFemaleStill },
    'male': { moving: lyingThighStretchMale, still: lyingThighStretchMaleStill },
    'female-older': { moving: lyingThighStretchFemaleOlder, still: lyingThighStretchFemaleOlderStill },
    'male-older': { moving: lyingThighStretchMaleOlder, still: lyingThighStretchMaleOlderStill },
  },
  'one-foot-in-front': {
    'female': { moving: oneFootInFrontFemale, still: oneFootInFrontFemaleStill },
    'male': { moving: oneFootInFrontMale, still: oneFootInFrontMaleStill },
    'female-older': { moving: oneFootInFrontFemaleOlder, still: oneFootInFrontFemaleOlderStill },
    'male-older': { moving: oneFootInFrontMaleOlder, still: oneFootInFrontMaleOlderStill },
  },
  'prone-knee-straightening': {
    'female': { moving: proneKneeStraighteningFemale, still: proneKneeStraighteningFemaleStill },
    'male': { moving: proneKneeStraighteningMale, still: proneKneeStraighteningMaleStill },
    'female-older': { moving: proneKneeStraighteningFemaleOlder, still: proneKneeStraighteningFemaleOlderStill },
    'male-older': { moving: proneKneeStraighteningMaleOlder, still: proneKneeStraighteningMaleOlderStill },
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
  'single-leg-sit-to-stand': {
    'female': { moving: singleLegSitToStandFemale, still: singleLegSitToStandFemaleStill },
    'male': { moving: singleLegSitToStandMale, still: singleLegSitToStandMaleStill },
    'female-older': { moving: singleLegSitToStandFemaleOlder, still: singleLegSitToStandFemaleOlderStill },
    'male-older': { moving: singleLegSitToStandMaleOlder, still: singleLegSitToStandMaleOlderStill },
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
  'small-knee-bend': {
    'female': { moving: smallKneeBendFemale, still: smallKneeBendFemaleStill },
    'male': { moving: smallKneeBendMale, still: smallKneeBendMaleStill },
    'female-older': { moving: smallKneeBendFemaleOlder, still: smallKneeBendFemaleOlderStill },
    'male-older': { moving: smallKneeBendMaleOlder, still: smallKneeBendMaleOlderStill },
  },
  'standing-heel-lift': {
    'female': { moving: standingHeelLiftFemale, still: standingHeelLiftFemaleStill },
    'male': { moving: standingHeelLiftMale, still: standingHeelLiftMaleStill },
    'female-older': { moving: standingHeelLiftFemaleOlder, still: standingHeelLiftFemaleOlderStill },
    'male-older': { moving: standingHeelLiftMaleOlder, still: standingHeelLiftMaleOlderStill },
  },
  'standing-leg-back': {
    'female': { moving: standingLegBackFemale, still: standingLegBackFemaleStill },
    'male': { moving: standingLegBackMale, still: standingLegBackMaleStill },
    'female-older': { moving: standingLegBackFemaleOlder, still: standingLegBackFemaleOlderStill },
    'male-older': { moving: standingLegBackMaleOlder, still: standingLegBackMaleOlderStill },
  },
  'standing-side-leg-lift': {
    'female': { moving: standingSideLegLiftFemale, still: standingSideLegLiftFemaleStill },
    'male': { moving: standingSideLegLiftMale, still: standingSideLegLiftMaleStill },
    'female-older': { moving: standingSideLegLiftFemaleOlder, still: standingSideLegLiftFemaleOlderStill },
    'male-older': { moving: standingSideLegLiftMaleOlder, still: standingSideLegLiftMaleOlderStill },
  },
  'step-down': {
    'female': { moving: stepDownFemale, still: stepDownFemaleStill },
    'male': { moving: stepDownMale, still: stepDownMaleStill },
    'female-older': { moving: stepDownFemaleOlder, still: stepDownFemaleOlderStill },
    'male-older': { moving: stepDownMaleOlder, still: stepDownMaleOlderStill },
  },
  'straight-leg-raise': {
    'female': { moving: straightLegRaiseFemale, still: straightLegRaiseFemaleStill },
    'male': { moving: straightLegRaiseMale, still: straightLegRaiseMaleStill },
    'female-older': { moving: straightLegRaiseFemaleOlder, still: straightLegRaiseFemaleOlderStill },
    'male-older': { moving: straightLegRaiseMaleOlder, still: straightLegRaiseMaleOlderStill },
  },
  'strap-hamstring-stretch': {
    'female': { moving: strapHamstringStretchFemale, still: strapHamstringStretchFemaleStill },
    'male': { moving: strapHamstringStretchMale, still: strapHamstringStretchMaleStill },
    'female-older': { moving: strapHamstringStretchFemaleOlder, still: strapHamstringStretchFemaleOlderStill },
    'male-older': { moving: strapHamstringStretchMaleOlder, still: strapHamstringStretchMaleOlderStill },
  },
  'strap-heel-slide': {
    'female': { moving: strapHeelSlideFemale, still: strapHeelSlideFemaleStill },
    'male': { moving: strapHeelSlideMale, still: strapHeelSlideMaleStill },
    'female-older': { moving: strapHeelSlideFemaleOlder, still: strapHeelSlideFemaleOlderStill },
    'male-older': { moving: strapHeelSlideMaleOlder, still: strapHeelSlideMaleOlderStill },
  },
  'walking': {
    'female': { moving: walkingFemale, still: walkingFemaleStill },
    'male': { moving: walkingMale, still: walkingMaleStill },
    'female-older': { moving: walkingFemaleOlder, still: walkingFemaleOlderStill },
    'male-older': { moving: walkingMaleOlder, still: walkingMaleOlderStill },
  },
  'wall-sit': {
    'female': { moving: wallSitFemale, still: wallSitFemaleStill },
    'male': { moving: wallSitMale, still: wallSitMaleStill },
    'female-older': { moving: wallSitFemaleOlder, still: wallSitFemaleOlderStill },
    'male-older': { moving: wallSitMaleOlder, still: wallSitMaleOlderStill },
  },
  'weight-shift': {
    'female': { moving: weightShiftFemale, still: weightShiftFemaleStill },
    'male': { moving: weightShiftMale, still: weightShiftMaleStill },
    'female-older': { moving: weightShiftFemaleOlder, still: weightShiftFemaleOlderStill },
    'male-older': { moving: weightShiftMaleOlder, still: weightShiftMaleOlderStill },
  },
};
