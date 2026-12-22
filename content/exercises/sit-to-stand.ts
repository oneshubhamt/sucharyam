import type { KeyPose } from '../../source/domain/figure.ts';
import type { Exercise } from '../../source/domain/exercise.ts';

/** Leaning forward on the seat, the weight already over the feet: just before standing, and just after sitting. */
const LEANING: KeyPose['pose'] = {
  middle: { 'pelvis.tilt': 34, 'spine.flex': 25, 'neck.flex': -30 },
  both: { 'hip.flex': 119, 'hip.abduct': 3, 'knee.flex': 104.5, 'ankle.flex': 19.5, 'shoulder.flex': 122, 'elbow.flex': 8 },
};

/**
 * The first exercise in the library, and the proof of the figure (package 1.4b-1). It is in the gym
 * collection only: it joins `physio` once the owner's sister has checked it.
 */
export const SIT_TO_STAND: Exercise = {
  id: 'sit-to-stand',
  version: 1,
  name: { en: 'Sit to stand' },
  otherNames: [{ en: 'Chair stand' }],
  description: { en: 'A person sitting on a chair leans forward, stands up without using their hands, then slowly sits down again.' },
  steps: [
    { en: 'Sit near the front of the chair, feet hip-width apart.' },
    { en: 'Lean forward a little.' },
    { en: 'Stand up slowly, using your legs, not your arms.' },
    { en: 'Stand tall, then sit down slowly.' },
  ],
  kind: 'strength',
  collections: ['gym'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gluteus-maximus'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial', 'adductors'],
    tertiary: ['erector-spinae', 'soleus', 'gluteus-medius'],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'reps',
  precautions: ['balance', 'knee-load'],
  how: {
    start: { en: 'Sitting toward the front of a firm chair without arms, against a wall. Feet flat, hip-width apart, a little behind the knees.' },
    movement: { en: 'Lean forward from the hips until the weight is over the feet, then straighten the hips and knees together. Go down the same way.' },
    ranges: {
      'knee.flex': [0, 105],
      'hip.flex': [0, 120],
      'ankle.flex': [0, 20],
      'pelvis.tilt': [-5, 35],
      'spine.flex': [0, 25],
    },
    tempo: { en: 'About two seconds up and two to three down; the slower the better.' },
    breathing: { en: 'Breathe out standing up, in sitting down. Never hold the breath.' },
    mistakes: [{ en: 'Dropping onto the seat.' }, { en: 'Letting the knees fall inward.' }, { en: 'Pushing up with the hands.' }],
    avoid: [{ en: 'A chair that can slide, or one so low that it cannot be done without a push.' }],
  },
  sources: [
    {
      title: 'NHS, Strength exercises: Sit-to-stand (last reviewed 28 February 2024)',
      url: 'https://www.nhs.uk/live-well/exercise/strength-exercises/',
      gives: 'The starting position and the steps.',
    },
    {
      title: 'Schenkman M and others, Whole-body movements during rising to standing from sitting. Physical Therapy 1990;70:638-648',
      url: 'https://doi.org/10.1093/ptj/70.10.638',
      gives: 'The order of the movement: lean forward, leave the seat until the ankles are bent most, then straighten.',
    },
    {
      title: 'Drafted with the figure, for a physiotherapist to check',
      gives: 'The joint angles and their ranges, the muscles, the tempo, the breathing, and what to avoid.',
    },
  ],
  checked: null,
  motion: {
    keys: [
      {
        name: 'seated',
        travel: 1,
        hold: 1,
        pose: {
          middle: { 'pelvis.tilt': -4, 'spine.flex': 6 },
          both: { 'hip.flex': 82, 'hip.abduct': 3, 'knee.flex': 102, 'ankle.flex': 16, 'shoulder.flex': 62, 'elbow.flex': 14 },
        },
      },
      {
        name: 'leaning',
        travel: 0.9,
        hold: 0,
        pose: LEANING,
      },
      {
        name: 'rising',
        travel: 0.5,
        hold: 0,
        pose: {
          middle: { 'pelvis.tilt': 34, 'spine.flex': 25, 'neck.flex': -30 },
          both: { 'hip.flex': 104, 'hip.abduct': 3, 'knee.flex': 88, 'ankle.flex': 18, 'shoulder.flex': 114, 'elbow.flex': 8 },
        },
      },
      { name: 'standing', travel: 1.4, hold: 1.2, pose: { both: { 'hip.abduct': 1 } } },
      { name: 'lowering', travel: 2.3, hold: 0, pose: LEANING },
    ],
    planted: ['left', 'right'],
    view: { yaw: -58, pitch: 8 },
    props: [{ kind: 'chair', satOnAt: 0 }],
    stills: [0, 1, 3],
  },
};
