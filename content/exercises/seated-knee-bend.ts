import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SEATED_KNEE_BEND: Exercise = {
  id: 'seated-knee-bend',
  version: 1,
  name: { en: 'Sitting knee bend', hi: 'बैठकर घुटना मोड़ना', kn: 'ಕುಳಿತು ಮೊಣಕಾಲು ಮಡಚುವುದು' },
  otherNames: [{ en: 'Seated heel slide' }],
  description: { en: 'A person sitting on a chair, one foot on a cloth, slides that foot back under the chair, holds, then slides it forward again.', hi: 'कुर्सी पर बैठकर, कपड़े पर रखे एक पैर को कुर्सी के नीचे पीछे की ओर सरकाना, थोड़ा रुकना, फिर वापस आगे सरकाना।', kn: 'ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತಿರುವ ಒಬ್ಬರು ಬಟ್ಟೆಯ ಮೇಲಿಟ್ಟ ಒಂದು ಪಾದವನ್ನು ಕುರ್ಚಿಯ ಕೆಳಗೆ ಹಿಂದಕ್ಕೆ ಜಾರಿಸುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಮತ್ತೆ ಮುಂದಕ್ಕೆ ಜಾರಿಸುತ್ತಾರೆ.' },
  steps: [
    { en: 'Sit on a firm chair, one foot on a smooth cloth on the floor.', hi: 'मज़बूत कुर्सी पर बैठें। ज़मीन पर एक चिकना कपड़ा रखें और एक पैर उस पर रखें।', kn: 'ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಿ. ನೆಲದ ಮೇಲೆ ನುಣುಪಾದ ಬಟ್ಟೆ ಹಾಕಿ, ಅದರ ಮೇಲೆ ಒಂದು ಪಾದ ಇಡಿ.' },
    { en: 'Slide that foot back under the chair, as far as is comfortable.', hi: 'उस पैर को पीछे, कुर्सी के नीचे सरकाएँ, जितना आराम से हो सके।', kn: 'ಆ ಪಾದವನ್ನು ಕುರ್ಚಿಯ ಕೆಳಗೆ ಹಿಂದಕ್ಕೆ ಜಾರಿಸಿ, ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Slide it slowly forward again.', hi: 'उसी पैर को धीरे-धीरे वापस आगे सरकाएँ।', kn: 'ಆ ಪಾದವನ್ನು ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಮುಂದಕ್ಕೆ ಜಾರಿಸಿ.' },
    { en: 'Take the cloth away before you stand up.', hi: 'खड़े होने से पहले कपड़ा हटा दें।', kn: 'ಎದ್ದು ನಿಲ್ಲುವ ಮೊದಲು, ಪಾದದ ಕೆಳಗಿನ ಬಟ್ಟೆಯನ್ನು ತೆಗೆದು ಪಕ್ಕಕ್ಕೆ ಇಡಿ.' },
  ],
  kind: 'mobility',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['chair', 'cloth'],
  position: 'chair',
  dose: 'reps',
  precautions: ['deep-knee-bend'],
  how: {
    start: { en: 'Sitting on a firm chair, one foot flat, the other on a cloth on a smooth floor, forearms on the arm rests.' },
    movement: { en: 'The foot slides back under the chair until the knee feels a comfortable stretch, holds, and slides forward again. The bottom stays on the seat.' },
    ranges: {
      'knee.flex': [55, 115],
      'hip.flex': [70, 100],
      'ankle.flex': [-28, 20],
    },
    tempo: { en: 'About two and a half seconds back, held five, two and a half forward.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Lifting the bottom off the seat.' }, { en: 'Leaning to one side.' }],
    avoid: [{ en: 'Forcing the bend.' }, { en: 'Standing up with the cloth still under the foot.' }],
  },
  sources: drafted(9, 13, 'southampton'),
  checked: null,
  movement: 'seated-knee-bend',
};
