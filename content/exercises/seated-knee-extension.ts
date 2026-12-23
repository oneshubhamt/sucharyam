import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SEATED_KNEE_EXTENSION: Exercise = {
  id: 'seated-knee-extension',
  version: 1,
  name: { en: 'Sitting knee straightening' },
  otherNames: [{ en: 'Long-arc quads' }],
  description: { en: 'A person sitting on a chair straightens one knee until the leg is out in front, holds, then lowers it slowly.' },
  steps: [
    { en: 'Sit tall on a firm chair, feet on the floor.' },
    { en: 'Pull the toes up.' },
    { en: 'Straighten the knee slowly, as far as it goes.' },
    { en: 'Hold for 3.' },
    { en: 'Lower it slowly.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: ['tibialis-anterior'],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Sitting tall on a firm chair, the thigh supported, feet on the floor, forearms on the arm rests.' },
    movement: { en: 'The knee straightens as far as it goes, the thigh staying on the seat, and bends slowly back.' },
    ranges: {
      'knee.flex': [0, 100],
      'hip.flex': [70, 100],
    },
    tempo: { en: 'About two seconds up, held three, two down.' },
    breathing: { en: 'Breathe out straightening. Never hold the breath.' },
    mistakes: [{ en: 'Swinging the leg.' }, { en: 'Leaning back.' }],
    avoid: [],
  },
  sources: drafted(8, 17),
  checked: null,
  movement: 'seated-knee-extension',
};
