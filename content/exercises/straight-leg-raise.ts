import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const STRAIGHT_LEG_RAISE: Exercise = {
  id: 'straight-leg-raise',
  version: 1,
  name: { en: 'Straight leg raise' },
  otherNames: [{ en: 'SLR' }],
  description: { en: 'A person lying on a bed with one knee bent tightens the other thigh, lifts that leg straight a little way, holds, then lowers it slowly.' },
  steps: [
    { en: 'Lie on your back, the other knee bent, foot flat.' },
    { en: 'Pull the toes up and tighten the thigh.' },
    { en: 'Lift the heel about a hand’s length off the bed.' },
    { en: 'Hold for 3.' },
    { en: 'Lower it slowly, the knee still straight.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['rectus-femoris', 'hip-flexors'],
    secondary: ['vastus-lateralis', 'vastus-medialis'],
    tertiary: ['rectus-abdominis'],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['back-load', 'breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, the other knee bent with its foot flat, to protect the back.' },
    movement: { en: 'The thigh tightens first; then the whole leg lifts from the hip, the knee held as straight as it goes, until the heel is about 20 cm up.' },
    ranges: {
      'hip.flex': [-20, 20],
      'knee.flex': [0, 8],
    },
    tempo: { en: 'About two seconds up, held three, and two or more down.' },
    breathing: { en: 'Breathe out lifting. Never hold the breath.' },
    mistakes: [{ en: 'Letting the knee sag as the leg lifts.' }, { en: 'Dropping the leg.' }],
    avoid: [{ en: 'Doing it before the thigh squeeze is easy.' }, { en: 'Doing it if it hurts the back.' }],
  },
  sources: drafted(4, 21),
  checked: null,
  movement: 'straight-leg-raise',
};
