import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const QUAD_SET: Exercise = {
  id: 'quad-set',
  version: 1,
  name: { en: 'Thigh squeeze' },
  otherNames: [{ en: 'Quad set' }, { en: 'Static quads' }],
  description: { en: 'A person lying on a bed tightens the front of one thigh, pressing the back of the knee down, holds, then lets go.' },
  steps: [
    { en: 'Lie on your back, legs straight.' },
    { en: 'Pull the toes up towards you.' },
    { en: 'Tighten the front of the thigh and press the back of the knee down.' },
    { en: 'Hold for 5, breathing normally.' },
    { en: 'Let go completely.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, a pillow under the head, the knee a little bent as it rests.' },
    movement: { en: 'The thigh tightens and the back of the knee presses into the bed, until the knee is as straight as it goes.' },
    ranges: {
      'knee.flex': [0, 16],
      'ankle.flex': [-25, 10],
    },
    tempo: { en: 'Tighten over a second, hold five seconds, let go fully.' },
    breathing: { en: 'Never hold the breath; counting aloud helps.' },
    mistakes: [{ en: 'Holding the breath.' }, { en: 'Lifting the whole leg off the bed.' }],
    avoid: [{ en: 'Forcing a knee that does not straighten: as straight as it goes is enough.' }],
  },
  sources: drafted(1, 27),
  checked: null,
  movement: 'quad-set',
};
