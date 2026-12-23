import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const BRIDGE: Exercise = {
  id: 'bridge',
  version: 1,
  name: { en: 'Bridge' },
  otherNames: [{ en: 'Glute bridge' }, { en: 'Pelvic lift' }],
  description: { en: 'A person lying on a bed with both knees bent lifts the hips until shoulders, hips and knees are in a line, holds, then lowers them slowly.' },
  steps: [
    { en: 'Lie on your back, knees bent, feet flat.' },
    { en: 'Tighten the buttocks.' },
    { en: 'Lift the hips until shoulders, hips and knees are in a line, or as far as is comfortable.' },
    { en: 'Hold for 3.' },
    { en: 'Lower slowly.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-maximus'],
    secondary: ['hamstrings-medial', 'hamstrings-lateral'],
    tertiary: ['erector-spinae'],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['back-load', 'breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed or mat, both knees bent, feet flat and hip-width apart, arms by the sides.' },
    movement: { en: 'The buttocks tighten and lift the hips, the feet staying still, until the body is a straight line from shoulders to knees.' },
    ranges: {
      'hip.flex': [-10, 60],
      'knee.flex': [60, 105],
      'spine.flex': [-15, 45],
    },
    tempo: { en: 'About two seconds up, held three, two down.' },
    breathing: { en: 'Breathe out lifting. Never hold the breath.' },
    mistakes: [{ en: 'Arching the back at the top.' }, { en: 'Letting the knees fall apart or together.' }],
    avoid: [{ en: 'A soft mattress, which makes it hard.' }],
  },
  sources: drafted(12, 3),
  checked: null,
  movement: 'bridge',
};
