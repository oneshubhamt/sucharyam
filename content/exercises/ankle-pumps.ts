import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const ANKLE_PUMPS: Exercise = {
  id: 'ankle-pumps',
  version: 1,
  name: { en: 'Ankle pumps' },
  otherNames: [{ en: 'Foot pumps' }],
  description: { en: 'A person lying on a bed bends both feet up towards them, then points them away, again and again.' },
  steps: [
    { en: 'Lie down, or sit with the legs supported.' },
    { en: 'Bend both feet up towards you.' },
    { en: 'Then point them away.' },
    { en: 'Keep a steady rhythm.' },
  ],
  kind: 'mobility',
  collections: ['physio'],
  muscles: {
    // The calf points the feet away, and is what the pump is for; the shin brings them back.
    primary: ['gastrocnemius', 'soleus'],
    secondary: ['tibialis-anterior'],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: [],
  how: {
    start: { en: 'Lying on the back on a firm bed, a pillow under the head, both legs straight and supported.' },
    movement: { en: 'Both feet bend up at the ankle, then point away, the legs staying still.' },
    ranges: {
      'ankle.flex': [-40, 15],
    },
    tempo: { en: 'About one second each way.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Curling the toes without moving the ankle.' }],
    avoid: [],
  },
  sources: drafted(5, 14),
  checked: null,
  movement: 'ankle-pumps',
};
