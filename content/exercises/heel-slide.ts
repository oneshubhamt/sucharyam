import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const HEEL_SLIDE: Exercise = {
  id: 'heel-slide',
  version: 1,
  name: { en: 'Heel slide' },
  otherNames: [{ en: 'Knee bend in lying' }],
  description: { en: 'A person lying on a bed slides one heel towards them on a cloth, bending the knee, holds, then slides it back.' },
  steps: [
    { en: 'Lie on your back, a smooth cloth under the heel.' },
    { en: 'Slide the heel towards you, as far as is comfortable.' },
    { en: 'Hold for 3.' },
    { en: 'Slide it slowly back, as straight as it goes.' },
  ],
  kind: 'mobility',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-medial', 'hamstrings-lateral'],
    secondary: [],
    tertiary: ['hip-flexors'],
  },
  equipment: ['bed', 'cloth'],
  position: 'lying',
  dose: 'reps',
  precautions: ['deep-knee-bend'],
  how: {
    start: { en: 'Lying on the back on a firm bed, both legs straight, a smooth cloth or a plastic bag under the heel.' },
    movement: { en: 'The heel slides along the bed towards the buttock, the hip and knee bending together, and slides back.' },
    ranges: {
      'knee.flex': [0, 110],
      'hip.flex': [-15, 60],
    },
    tempo: { en: 'Two to three seconds each way, held three seconds.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Forcing the bend.' }, { en: 'Letting the heel leave the bed.' }],
    avoid: [{ en: 'Standing up with the cloth or bag still under the foot.' }],
  },
  sources: drafted(2, 23),
  checked: null,
  movement: 'heel-slide',
};
