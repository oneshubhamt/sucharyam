/**
 * The muscles an exercise can name and both figures can light (PLAN §10). An id is never renamed or used
 * again. Their names, groups and anatomical terms are in `content/muscles.ts`; package 1.5 makes the list
 * more detailed, and adds the tendons, ligaments and other structures beside it.
 */

export const MUSCLE_IDS = [
  'rectus-femoris',
  'vastus-lateralis',
  'vastus-medialis',
  'adductors',
  'hamstrings-lateral',
  'hamstrings-medial',
  'gastrocnemius',
  'soleus',
  'tibialis-anterior',
  'peroneals',
  'gluteus-maximus',
  'gluteus-medius',
  'hip-flexors',
  'rectus-abdominis',
  'obliques',
  'erector-spinae',
  'latissimus-dorsi',
  'trapezius-upper',
  'trapezius-lower',
  'pectoralis-major',
  'deltoid-front',
  'deltoid-side',
  'deltoid-rear',
  'biceps',
  'triceps',
  'forearm-flexors',
  'forearm-extensors',
  'diaphragm',
] as const;
export type MuscleId = (typeof MUSCLE_IDS)[number];
