import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const STRAIGHT_LEG_RAISE: Exercise = {
  id: 'straight-leg-raise',
  version: 1,
  name: { en: 'Straight leg raise', hi: 'पैर सीधा रखकर उठाना', kn: 'ಕಾಲು ಮಡಚದೆ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'SLR' }],
  description: {
    en: 'A person lying on a bed with one knee bent tightens the other thigh, lifts that leg straight a little way, holds, then lowers it slowly.',
    hi: 'बिस्तर पर एक घुटना मोड़कर लेटे हुए, दूसरे पैर की जाँघ कसना, उस पैर को सीधा रखते हुए थोड़ा उठाना, रुकना, फिर धीरे-धीरे नीचे लाना।',
    kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಒಂದು ಮೊಣಕಾಲು ಮಡಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಇನ್ನೊಂದು ತೊಡೆಯನ್ನು ಬಿಗಿ ಮಾಡಿ, ಆ ಕಾಲನ್ನು ನೇರವಾಗಿಟ್ಟು ಸ್ವಲ್ಪ ಮೇಲಕ್ಕೆ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your back. Bend the knee of the leg you are not lifting, foot flat.', hi: 'पीठ के बल लेटें। जो पैर नहीं उठाना है, उसका घुटना मोड़ें और तलवा बिस्तर पर टिकाएँ।', kn: 'ಅಂಗಾತ ಮಲಗಿ. ಎತ್ತದಿರುವ ಕಾಲಿನ ಮೊಣಕಾಲು ಮಡಚಿ, ಆ ಪಾದವನ್ನು ಹಾಸಿಗೆಯ ಮೇಲೆ ಪೂರ್ತಿ ಊರಿ.' },
    { en: 'Pull the toes up and tighten the thigh.', hi: 'जो पैर उठाना है, उसका पंजा ऊपर, अपनी ओर मोड़ें और जाँघ कसें।', kn: 'ಎತ್ತುವ ಕಾಲಿನ ಪಾದವನ್ನು ನಿಮ್ಮ ಕಡೆಗೆ ಬಗ್ಗಿಸಿ, ತೊಡೆ ಬಿಗಿ ಮಾಡಿ.' },
    { en: 'Lift the heel about a hand span (20 cm) off the bed.', hi: 'एड़ी को बिस्तर से लगभग एक बित्ता ऊपर उठाएँ।', kn: 'ಹಿಮ್ಮಡಿಯನ್ನು ಹಾಸಿಗೆಯಿಂದ ಸುಮಾರು ಒಂದು ಗೇಣಿನಷ್ಟು ಮೇಲಕ್ಕೆ ಎತ್ತಿ.' },
    { en: 'Hold for 3.', hi: 'ऐसे ही रुककर 3 तक गिनें।', kn: '3 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower it slowly, the knee still straight.', hi: 'घुटना सीधा रखते हुए पैर धीरे-धीरे नीचे लाएँ।', kn: 'ಮೊಣಕಾಲನ್ನು ನೇರವಾಗಿಯೇ ಇಟ್ಟು, ಕಾಲನ್ನು ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['rectus-femoris', 'hip-flexors'],
    secondary: ['vastus-lateralis', 'vastus-medialis'],
    tertiary: ['rectus-abdominis'],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['back-load', 'breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, the other knee bent with its foot flat, to protect the back.' },
    movement: { en: 'The thigh tightens first; then the whole leg lifts from the hip, the knee held as straight as it goes, until the heel is about 20 cm up.' },
    ranges: {
      'hip.flex': [-20, 20],
      'knee.flex': [0, 8],
    },
    tempo: { en: 'About two seconds up, held three, and two or more down.' },
    breathing: { en: 'Breathe out lifting. Never hold the breath.' },
    mistakes: [{ en: 'Letting the knee sag as the leg lifts.' }, { en: 'Dropping the leg.' }],
    avoid: [{ en: 'Doing it before the thigh squeeze is easy.' }, { en: 'Doing it if it hurts the back.' }],
  },
  sources: drafted(4, 21, 'aaos'),
  checked: null,
  movement: 'straight-leg-raise',
};
