/**
 * The muscles' names (PLAN §10): the plain one, the anatomical one (Terminologia Anatomica), and the group
 * training is counted by. Hindi and Kannada names join with the first screen that shows one, through the
 * review in docs/LANGUAGE.md. Package 1.5 makes the list more detailed.
 */

import type { MuscleId } from '../source/domain/muscles.ts';

export const MUSCLE_GROUPS = ['quads', 'hamstrings', 'glutes', 'calves', 'hips', 'core', 'back', 'chest', 'shoulders', 'arms', 'forearms'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export interface Muscle {
  readonly en: string;
  readonly anatomical: string;
  readonly group: MuscleGroup;
}

export const MUSCLES: Readonly<Record<MuscleId, Muscle>> = {
  'rectus-femoris': { en: 'Front of the thigh', anatomical: 'musculus rectus femoris', group: 'quads' },
  'vastus-lateralis': { en: 'Outer front of the thigh', anatomical: 'musculus vastus lateralis', group: 'quads' },
  'vastus-medialis': { en: 'Inner front of the thigh, above the knee', anatomical: 'musculus vastus medialis', group: 'quads' },
  adductors: { en: 'Inner thigh', anatomical: 'musculi adductores', group: 'hips' },
  'hamstrings-lateral': { en: 'Back of the thigh, outer side', anatomical: 'musculus biceps femoris', group: 'hamstrings' },
  'hamstrings-medial': { en: 'Back of the thigh, inner side', anatomical: 'musculus semitendinosus et musculus semimembranosus', group: 'hamstrings' },
  gastrocnemius: { en: 'Calf', anatomical: 'musculus gastrocnemius', group: 'calves' },
  soleus: { en: 'Lower calf', anatomical: 'musculus soleus', group: 'calves' },
  'tibialis-anterior': { en: 'Front of the shin', anatomical: 'musculus tibialis anterior', group: 'calves' },
  peroneals: { en: 'Outer side of the shin', anatomical: 'musculus fibularis longus et brevis', group: 'calves' },
  'gluteus-maximus': { en: 'Buttock', anatomical: 'musculus gluteus maximus', group: 'glutes' },
  'gluteus-medius': { en: 'Side of the hip', anatomical: 'musculus gluteus medius', group: 'glutes' },
  'hip-flexors': { en: 'Front of the hip', anatomical: 'musculus iliopsoas', group: 'hips' },
  'rectus-abdominis': { en: 'Front of the belly', anatomical: 'musculus rectus abdominis', group: 'core' },
  obliques: { en: 'Side of the belly', anatomical: 'musculi obliqui abdominis', group: 'core' },
  'erector-spinae': { en: 'Along the spine', anatomical: 'musculus erector spinae', group: 'back' },
  'latissimus-dorsi': { en: 'Side of the back', anatomical: 'musculus latissimus dorsi', group: 'back' },
  'trapezius-upper': { en: 'Between neck and shoulder', anatomical: 'musculus trapezius, pars descendens', group: 'back' },
  'trapezius-lower': { en: 'Between the shoulder blades', anatomical: 'musculus trapezius, pars transversa et ascendens', group: 'back' },
  'pectoralis-major': { en: 'Chest', anatomical: 'musculus pectoralis major', group: 'chest' },
  'deltoid-front': { en: 'Front of the shoulder', anatomical: 'musculus deltoideus, pars clavicularis', group: 'shoulders' },
  'deltoid-side': { en: 'Side of the shoulder', anatomical: 'musculus deltoideus, pars acromialis', group: 'shoulders' },
  'deltoid-rear': { en: 'Back of the shoulder', anatomical: 'musculus deltoideus, pars spinalis', group: 'shoulders' },
  biceps: { en: 'Front of the upper arm', anatomical: 'musculus biceps brachii', group: 'arms' },
  triceps: { en: 'Back of the upper arm', anatomical: 'musculus triceps brachii', group: 'arms' },
  'forearm-flexors': { en: 'Inner forearm', anatomical: 'musculi flexores antebrachii', group: 'forearms' },
  'forearm-extensors': { en: 'Outer forearm', anatomical: 'musculi extensores antebrachii', group: 'forearms' },
  diaphragm: { en: 'Breathing muscle, under the ribs', anatomical: 'diaphragma', group: 'core' },
};
