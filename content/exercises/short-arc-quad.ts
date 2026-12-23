import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SHORT_ARC_QUAD: Exercise = {
  id: 'short-arc-quad',
  version: 1,
  name: { en: 'Knee straightening over a roll' },
  otherNames: [{ en: 'Short-arc quads' }, { en: 'Inner-range quads' }],
  description: { en: 'A person lying on a bed with a rolled towel under one knee lifts the heel until the knee is straight, holds, then lowers it slowly.' },
  steps: [
    { en: 'Lie on your back, a firm roll under the knee.' },
    { en: 'Lift the heel until the knee is as straight as it goes.' },
    { en: 'Keep the back of the knee on the roll.' },
    { en: 'Hold for 5.' },
    { en: 'Lower slowly.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed', 'towel'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, a rolled towel or blanket under the knee, the heel resting.' },
    movement: { en: 'The heel lifts until the knee is as straight as it goes, the thigh staying on the roll.' },
    ranges: {
      'knee.flex': [0, 45],
      'hip.flex': [-5, 30],
    },
    tempo: { en: 'About two seconds up, held five, two down.' },
    breathing: { en: 'Breathe normally. Never hold the breath.' },
    mistakes: [{ en: 'Lifting the thigh off the roll.' }, { en: 'Dropping the heel.' }],
    avoid: [{ en: 'Resting with the roll under the knee afterwards: the knee can stiffen bent.' }],
  },
  sources: drafted(3, 20),
  checked: null,
  movement: 'short-arc-quad',
};
