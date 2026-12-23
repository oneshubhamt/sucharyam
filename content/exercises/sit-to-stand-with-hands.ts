import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SIT_TO_STAND_WITH_HANDS: Exercise = {
  id: 'sit-to-stand-with-hands',
  version: 1,
  name: { en: 'Sit to stand, with the hands' },
  otherNames: [{ en: 'Chair stand, from a high seat' }],
  description: { en: 'A person sitting on a raised chair with arm rests leans forward, pushes up with their hands and stands, then reaches back for the arm rests and slowly sits down again.' },
  steps: [
    { en: 'Use a firm chair with arm rests, its back against a wall. A firm, flat cushion or a folded blanket raises the seat.' },
    { en: 'Hands on the front of the arm rests, lean forward until the nose is over the toes.' },
    { en: 'Push up, hands on the arm rests until nearly upright, and stand tall.' },
    { en: 'Reach back for the arm rests with both hands.' },
    { en: 'Lower slowly, hands pressing all the way, until seated.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gluteus-maximus'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial', 'adductors'],
    tertiary: ['erector-spinae', 'soleus', 'triceps'],
  },
  equipment: ['chair', 'blanket'],
  position: 'chair',
  dose: 'reps',
  precautions: ['balance', 'knee-load'],
  how: {
    start: { en: 'Sitting near the front of a firm chair with arm rests, against a wall, the seat raised with a firm, flat cushion or a folded blanket. Feet flat, hip-width apart.' },
    movement: { en: 'The body leans forward from the hips until the weight is over the feet, then hips and knees straighten together, the hands pressing on the arm rests until nearly upright. Down: both hands reach back to the arm rests first, then hips and knees bend slowly, the hands pressing until seated.' },
    ranges: {
      'knee.flex': [0, 100],
      'hip.flex': [-5, 115],
      'ankle.flex': [-5, 20],
      'spine.flex': [0, 12],
    },
    tempo: { en: 'Slow both ways; slower down than up.' },
    breathing: { en: 'Breathe out standing up, in sitting down. Never hold the breath.' },
    mistakes: [{ en: 'Dropping onto the seat.' }, { en: 'Sitting down before both hands are on the arm rests.' }, { en: 'Letting the knees fall inward.' }],
    avoid: [{ en: 'A light plastic chair or one that can slide, a soft cushion, and a low seat.' }],
  },
  sources: drafted(14, 4),
  checked: null,
  variantOf: 'sit-to-stand',
  movement: 'sit-to-stand-with-hands',
};
