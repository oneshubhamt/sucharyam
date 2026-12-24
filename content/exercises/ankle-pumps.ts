import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const ANKLE_PUMPS: Exercise = {
  id: 'ankle-pumps',
  version: 1,
  name: { en: 'Ankle pumps', hi: 'पंजे ऊपर-नीचे करना', kn: 'ಪಾದ ಹಿಂದೆ-ಮುಂದೆ ಬಗ್ಗಿಸುವುದು' },
  otherNames: [{ en: 'Foot pumps' }],
  description: {
    en: 'A person lying on a bed bends both feet up towards them, then points them away, again and again.',
    hi: 'बिस्तर पर लेटकर दोनों पंजे अपनी ओर मोड़ना, फिर अपने से दूर, आगे की ओर झुकाना, बार-बार।',
    kn: 'ಹಾಸಿಗೆಯಲ್ಲಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಎರಡೂ ಪಾದಗಳನ್ನು ತಮ್ಮ ಕಡೆಗೆ ಬಗ್ಗಿಸಿ, ನಂತರ ತಮ್ಮಿಂದ ದೂರಕ್ಕೆ ಬಗ್ಗಿಸುತ್ತಾರೆ. ಹೀಗೆ ಮತ್ತೆ ಮತ್ತೆ ಮಾಡುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie down, or sit with the legs supported.', hi: 'लेट जाएँ, या ऐसे बैठें कि पूरे पैरों को नीचे से सहारा मिले।', kn: 'ಮಲಗಿಕೊಳ್ಳಿ, ಅಥವಾ ಕಾಲುಗಳಿಗೆ ಆಧಾರ ಕೊಟ್ಟು ಕುಳಿತುಕೊಳ್ಳಿ.' },
    { en: 'Bend both feet up towards you.', hi: 'दोनों पंजे अपनी ओर मोड़ें।', kn: 'ಎರಡೂ ಪಾದಗಳನ್ನು ನಿಮ್ಮ ಕಡೆಗೆ ಮೇಲಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Then point them away.', hi: 'फिर दोनों पंजे अपने से दूर, आगे की ओर झुकाएँ।', kn: 'ನಂತರ ಪಾದಗಳನ್ನು ನಿಮ್ಮಿಂದ ದೂರಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Keep a steady rhythm.', hi: 'एक जैसी रफ़्तार बनाए रखें।', kn: 'ಒಂದೇ ವೇಗದಲ್ಲಿ ಮಾಡುತ್ತಿರಿ.' },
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
  sources: drafted(5, 14, 'wyeValley'),
  checked: null,
  movement: 'ankle-pumps',
};
