import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SIDE_LEG_LIFT: Exercise = {
  id: 'side-leg-lift',
  version: 1,
  name: { en: 'Side-lying leg lift' },
  otherNames: [{ en: 'Hip abduction in side-lying' }],
  description: { en: 'A person lying on their side, the lower knee bent, lifts the straight upper leg a little way, holds, then lowers it slowly.' },
  steps: [
    { en: 'Lie on your side, the lower knee bent.' },
    { en: 'Keep the top leg straight, toes pointing forwards.' },
    { en: 'Lift it, not very high.' },
    { en: 'Hold for 3.' },
    { en: 'Lower it slowly.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-medius'],
    secondary: [],
    tertiary: ['gluteus-maximus'],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['hip-load'],
  how: {
    start: { en: 'Lying on the side on a bed, a pillow under the head, the leg to be worked on top and the lower knee bent for balance.' },
    movement: { en: 'The top leg lifts out to the side from the hip, straight, the toes pointing forwards.' },
    ranges: {
      'hip.abduct': [-15, 30],
      'knee.flex': [0, 8],
    },
    tempo: { en: 'About two seconds up, held three, two down.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Letting the leg drift forwards.' }, { en: 'Rolling back to lift it higher.' }],
    avoid: [{ en: 'Doing it if the hip or shoulder underneath hurts.' }],
  },
  sources: drafted(13, 1),
  checked: null,
  movement: 'side-leg-lift',
};
