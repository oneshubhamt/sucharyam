import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const HEEL_SLIDE: Exercise = {
  id: 'heel-slide',
  version: 1,
  name: { en: 'Heel slide', hi: 'एड़ी सरकाना', kn: 'ಹಿಮ್ಮಡಿ ಜಾರಿಸುವುದು' },
  otherNames: [{ en: 'Knee bend in lying' }],
  description: {
    en: 'A person lying on a bed slides one heel towards them on a cloth, bending the knee, holds, then slides it back.',
    hi: 'बिस्तर पर लेटकर, कपड़े पर एक एड़ी अपनी ओर सरकाते हुए घुटना मोड़ना, थोड़ा रुकना, फिर एड़ी वापस सरकाना।',
    kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಮಲಗಿರುವ ಒಬ್ಬರು ಬಟ್ಟೆಯ ಮೇಲಿಟ್ಟ ಒಂದು ಹಿಮ್ಮಡಿಯನ್ನು ತಮ್ಮ ಕಡೆಗೆ ಜಾರಿಸುತ್ತಾ ಮೊಣಕಾಲು ಮಡಚುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಹಿಮ್ಮಡಿಯನ್ನು ವಾಪಸ್ ಜಾರಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your back, a smooth cloth under the heel.', hi: 'पीठ के बल लेटें, एड़ी के नीचे चिकना कपड़ा रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ, ಹಿಮ್ಮಡಿಯ ಕೆಳಗೆ ನುಣುಪಾದ ಬಟ್ಟೆ ಇರಲಿ.' },
    { en: 'Slide the heel towards you, as far as is comfortable.', hi: 'एड़ी को अपनी ओर सरकाएँ, जितना आराम से हो सके।', kn: 'ಹಿಮ್ಮಡಿಯನ್ನು ನಿಮ್ಮ ಕಡೆಗೆ ಜಾರಿಸಿ, ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ.' },
    { en: 'Hold for 3.', hi: 'ऐसे ही रुककर 3 तक गिनें।', kn: '3 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Slide it slowly back, as straight as it goes.', hi: 'एड़ी को धीरे-धीरे वापस सरकाएँ, जहाँ तक पैर सीधा हो सके।', kn: 'ಹಿಮ್ಮಡಿಯನ್ನು ನಿಧಾನವಾಗಿ ವಾಪಸ್ ಜಾರಿಸಿ, ಕಾಲನ್ನು ಆಗುವಷ್ಟು ನೇರ ಮಾಡಿ.' },
    { en: 'Take the cloth away before you stand up.', hi: 'खड़े होने से पहले कपड़ा हटा दें।', kn: 'ಎದ್ದು ನಿಲ್ಲುವ ಮೊದಲು, ಪಾದದ ಕೆಳಗಿನ ಬಟ್ಟೆಯನ್ನು ತೆಗೆದು ಪಕ್ಕಕ್ಕೆ ಇಡಿ.' },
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
  sources: drafted(2, 23, 'oxford'),
  checked: null,
  movement: 'heel-slide',
};
