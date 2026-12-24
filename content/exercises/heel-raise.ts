import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const HEEL_RAISE: Exercise = {
  id: 'heel-raise',
  version: 1,
  name: { en: 'Heel raises, holding on', hi: 'सहारा लेकर एड़ियाँ उठाना', kn: 'ಆಸರೆ ಹಿಡಿದು ಹಿಮ್ಮಡಿ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Calf raises' }],
  description: {
    en: 'A person standing with both hands on a kitchen counter rises onto the balls of both feet, holds, then lowers slowly.',
    hi: 'रसोई के स्लैब पर दोनों हाथ रखकर, दोनों पंजों पर ऊपर उठना, थोड़ा रुकना, फिर धीरे-धीरे नीचे आना।',
    kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ಎರಡೂ ಹಿಮ್ಮಡಿಗಳನ್ನು ಎತ್ತಿ, ಪಾದಗಳ ಮುಂಭಾಗದ ಮೇಲೆ ನಿಲ್ಲುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Rise slowly onto the balls of both feet.', hi: 'दोनों एड़ियाँ धीरे-धीरे ऊपर उठाएँ, पंजे ज़मीन पर ही टिके रहें।', kn: 'ಎರಡೂ ಹಿಮ್ಮಡಿಗಳನ್ನು ನಿಧಾನವಾಗಿ ಎತ್ತಿ, ಪಾದಗಳ ಮುಂಭಾಗದ ಮೇಲೆ ನಿಲ್ಲಿ.' },
    { en: 'Hold for 2.', hi: 'ऐसे ही रुककर 2 तक गिनें।', kn: '2 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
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
  sources: drafted(15, 7, 'oxford', 'aaos'),
  checked: null,
  movement: 'heel-raise',
};
