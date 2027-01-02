/**
 * The words around how an exercise is done, precisely (PLAN §10), which only the physiotherapist who checks it reads. They
 * are in English only, as that account of it is; no patient ever comes to them.
 */

import type { Exercise, Range } from '../../../domain/exercise.ts';
import { LIMB_ANGLES, MIDDLE_ANGLES, type JointAngle } from '../../../domain/figure.ts';

export const PHYSIO = {
  title: 'For the physiotherapist to check',
  about: 'In English only. Patients do not see this page.',
  otherNames: 'Also called',
  start: 'Start',
  movement: 'Movement',
  ranges: 'Joint ranges',
  tempo: 'Tempo',
  breathing: 'Breathing',
  mistakes: 'Common mistakes',
  avoid: 'Avoid',
  primary: 'Muscles working most',
  secondary: 'Muscles helping',
  tertiary: 'Muscles working a little',
  equipment: 'Needs',
  precautions: 'Take care with',
  sources: 'Where this comes from',
} as const;

/** Each angle as a physiotherapist names it: the joint, and which way is above 0 and which below (`domain/figure.ts`). */
const ANGLES: Readonly<Record<JointAngle, readonly [joint: string, above: string, below: string]>> = {
  'pelvis.tilt': ['Whole body', 'leaning forward', 'leaning back'],
  'pelvis.turn': ['Whole body', 'turned left', 'turned right'],
  'pelvis.lean': ['Whole body', 'leaning left', 'leaning right'],
  'spine.flex': ['Spine', 'flexion', 'extension'],
  'spine.turn': ['Spine', 'rotation left', 'rotation right'],
  'spine.bend': ['Spine', 'side bend left', 'side bend right'],
  'neck.flex': ['Neck', 'flexion', 'extension'],
  'neck.turn': ['Neck', 'rotation left', 'rotation right'],
  'neck.bend': ['Neck', 'side bend left', 'side bend right'],
  'hip.flex': ['Hip', 'flexion', 'extension'],
  'hip.abduct': ['Hip', 'abduction', 'adduction'],
  'hip.rotate': ['Hip', 'outward rotation', 'inward rotation'],
  'knee.flex': ['Knee', 'flexion', 'extension'],
  'ankle.flex': ['Ankle', 'dorsiflexion', 'plantarflexion'],
  'shoulder.flex': ['Shoulder', 'flexion', 'extension'],
  'shoulder.abduct': ['Shoulder', 'abduction', 'adduction'],
  'shoulder.rotate': ['Shoulder', 'outward rotation', 'inward rotation'],
  'elbow.flex': ['Elbow', 'flexion', 'extension'],
  'forearm.turn': ['Forearm', 'supination', 'pronation'],
  'wrist.flex': ['Wrist', 'flexion', 'extension'],
  'wrist.side': ['Wrist', 'side bend to the thumb', 'side bend to the little finger'],
};

/** "Ankle: 40° plantarflexion to 15° dorsiflexion": every number as it is measured, none below 0. */
export function rangeText(angle: JointAngle, [least, most]: Range): string {
  const [joint, above, below] = ANGLES[angle];
  const [from, to] = [`${String(Math.abs(least))}°`, `${String(Math.abs(most))}°`];
  if (least < 0 && most > 0) return `${joint}: ${from} ${below} to ${to} ${above}`;
  return `${joint}: ${from} to ${to} ${least < 0 ? below : above}`;
}

/** Every range an exercise states, from the middle of the body to its limbs. */
export const rangeTexts = (ranges: Exercise['how']['ranges']): readonly string[] =>
  [...MIDDLE_ANGLES, ...LIMB_ANGLES].flatMap((angle) => (ranges[angle] === undefined ? [] : [rangeText(angle, ranges[angle])]));

/** The library's own ids are plain English: "knee-load", "gluteus-medius". */
export const idText = (ids: readonly string[]): string => ids.map((id) => id.replaceAll('-', ' ')).join(', ');
