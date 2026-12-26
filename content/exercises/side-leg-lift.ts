import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SIDE_LEG_LIFT: Exercise = {
  id: 'side-leg-lift',
  version: 1,
  name: { en: 'Side-lying leg lift', hi: 'करवट लेकर पैर उठाना', kn: 'ಪಕ್ಕಕ್ಕೆ ತಿರುಗಿ ಮಲಗಿ ಕಾಲು ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Hip abduction in side-lying' }],
  description: {
    en: 'A person lying on their side, the lower knee bent, lifts the straight upper leg a little way, holds, then lowers it slowly.',
    hi: 'करवट लेकर, नीचे वाला घुटना मोड़कर, ऊपर वाले पैर को सीधा रखते हुए थोड़ा उठाना, रुकना, फिर धीरे-धीरे नीचे लाना।',
    kn: 'ಪಕ್ಕಕ್ಕೆ ತಿರುಗಿ, ಕೆಳಗಿನ ಮೊಣಕಾಲು ಮಡಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಮೇಲಿನ ಕಾಲನ್ನು ನೇರವಾಗಿಟ್ಟು ಸ್ವಲ್ಪ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your side, the lower knee bent.', hi: 'करवट लेकर लेटें, नीचे वाले पैर का घुटना मोड़ें।', kn: 'ಪಕ್ಕಕ್ಕೆ ತಿರುಗಿ ಮಲಗಿ, ಕೆಳಗಿನ ಕಾಲಿನ ಮೊಣಕಾಲು ಮಡಚಿ.' },
    { en: 'Keep the top leg straight, toes pointing forwards.', hi: 'ऊपर वाला पैर सीधा रखें, पंजा सामने की ओर।', kn: 'ಮೇಲಿನ ಕಾಲು ನೇರವಾಗಿರಲಿ, ಕಾಲ್ಬೆರಳುಗಳು ಮುಂದಕ್ಕೆ ತಿರುಗಿರಲಿ.' },
    { en: 'Lift it, not very high.', hi: 'ऊपर वाला पैर उठाएँ, बहुत ऊँचा नहीं।', kn: 'ಮೇಲಿನ ಕಾಲನ್ನು ಎತ್ತಿ, ತುಂಬಾ ಎತ್ತರಕ್ಕೆ ಬೇಡ.' },
    { en: 'Hold for 3.', hi: 'ऐसे ही रुककर 3 तक गिनें।', kn: '3 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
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
    avoid: [{ en: 'Doing it if the hip or shoulder underneath hurts: do the lying leg slide instead.' }],
  },
  sources: drafted(13, 1, 'aaos'),
  checked: null,
  movement: 'side-leg-lift',
};
