import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const BRIDGE: Exercise = {
  id: 'bridge',
  version: 1,
  name: { en: 'Bridge', hi: 'कूल्हे ऊपर उठाना', kn: 'ಮಲಗಿ ಸೊಂಟ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Glute bridge' }, { en: 'Pelvic lift' }],
  description: {
    en: 'A person lying on a bed with both knees bent lifts the hips until shoulders, hips and knees are in a line, holds, then lowers them slowly.',
    hi: 'बिस्तर पर दोनों घुटने मोड़कर लेटे हुए, कंधे, कूल्हे और घुटने एक सीध में आने तक कूल्हे ऊपर उठाना, थोड़ा रुकना, फिर धीरे-धीरे नीचे लाना।',
    kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಎರಡೂ ಮೊಣಕಾಲು ಮಡಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಭುಜ, ಸೊಂಟ ಮತ್ತು ಮೊಣಕಾಲು ಒಂದೇ ಸಾಲಿಗೆ ಬರುವವರೆಗೆ ಸೊಂಟ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your back, knees bent, feet flat.', hi: 'पीठ के बल लेटें, दोनों घुटने मोड़ें और तलवे बिस्तर पर टिकाएँ।', kn: 'ಅಂಗಾತ ಮಲಗಿ. ಎರಡೂ ಮೊಣಕಾಲು ಮಡಚಿ, ಪಾದಗಳನ್ನು ಹಾಸಿಗೆಯ ಮೇಲೆ ಪೂರ್ತಿ ಊರಿ.' },
    { en: 'Tighten the buttocks.', hi: 'कूल्हे कसें।', kn: 'ಪೃಷ್ಠವನ್ನು ಬಿಗಿ ಮಾಡಿ.' },
    { en: 'Lift the hips until shoulders, hips and knees are in a line, or as far as is comfortable.', hi: 'कूल्हे इतने ऊपर उठाएँ कि कंधे, कूल्हे और घुटने एक सीध में आ जाएँ, या जहाँ तक आराम से हो सके।', kn: 'ಭುಜ, ಸೊಂಟ ಮತ್ತು ಮೊಣಕಾಲು ಒಂದೇ ಸಾಲಿಗೆ ಬರುವವರೆಗೆ, ಅಥವಾ ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ, ಸೊಂಟ ಎತ್ತಿ.' },
    { en: 'Hold for 3.', hi: 'ऐसे ही रुककर 3 तक गिनें।', kn: '3 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-maximus'],
    secondary: ['hamstrings-medial', 'hamstrings-lateral'],
    tertiary: ['erector-spinae'],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['back-load', 'breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed or mat, both knees bent, feet flat and hip-width apart, arms by the sides.' },
    movement: { en: 'The buttocks tighten and lift the hips, the feet staying still, until the body is a straight line from shoulders to knees.' },
    ranges: {
      'hip.flex': [-10, 60],
      'knee.flex': [60, 105],
      'spine.flex': [-15, 45],
    },
    tempo: { en: 'About two seconds up, held three, two down.' },
    breathing: { en: 'Breathe out lifting. Never hold the breath.' },
    mistakes: [{ en: 'Arching the back at the top.' }, { en: 'Letting the knees fall apart or together.' }],
    avoid: [
      { en: 'A soft mattress, which makes it hard.' },
      { en: 'Going on with a cramp behind the thigh: bring the feet closer. If bending the knee hurts, take them a little further away.' },
    ],
  },
  sources: drafted(12, 3, 'oxford'),
  checked: null,
  movement: 'bridge',
};
