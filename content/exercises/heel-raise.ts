import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const HEEL_RAISE: Exercise = {
  id: 'heel-raise',
  version: 1,
  name: { en: 'Heel raises, holding on' },
  otherNames: [{ en: 'Calf raises' }],
  description: { en: 'A person standing with both hands on a kitchen counter rises onto the balls of both feet, holds, then lowers slowly.' },
  steps: [
    { en: 'Stand with both hands on a counter or a heavy table.' },
    { en: 'Rise slowly onto the balls of both feet.' },
    { en: 'Hold for 2.' },
    { en: 'Lower slowly.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gastrocnemius', 'soleus'],
    secondary: [],
    tertiary: ['peroneals'],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'reps',
  precautions: ['balance'],
  how: {
    start: { en: 'Standing with both hands on a kitchen counter or a heavy table, feet hip-width apart.' },
    movement: { en: 'Both heels rise together until the weight is on the balls of the feet, the knees straight, and come down slowly.' },
    ranges: {
      'ankle.flex': [-40, 10],
      'knee.flex': [0, 8],
    },
    tempo: { en: 'About two seconds up, held two, two down.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Rocking forward onto the counter.' }, { en: 'Dropping the heels.' }],
    avoid: [{ en: 'Letting go of the counter.' }],
  },
  sources: drafted(15, 7),
  checked: null,
  movement: 'heel-raise',
};
