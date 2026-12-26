import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SEATED_HAMSTRING_STRETCH: Exercise = {
  id: 'seated-hamstring-stretch',
  version: 1,
  name: { en: 'Back-of-thigh stretch, sitting', hi: 'बैठकर जाँघ के पीछे का खिंचाव', kn: 'ಕುಳಿತು ತೊಡೆಯ ಹಿಂದಿನ ಸ್ನಾಯು ಹಿಗ್ಗಿಸುವುದು' },
  otherNames: [{ en: 'Hamstring stretch' }],
  description: { en: 'A person sitting a little forward on a chair, one leg out straight on its heel, leans forward from the hips with a straight back and stays there.', hi: 'कुर्सी पर थोड़ा आगे की ओर बैठकर, एक पैर सामने सीधा करके एड़ी पर टिकाना, पीठ सीधी रखते हुए कूल्हों से आगे झुकना और वहीं रुके रहना।', kn: 'ಒಬ್ಬರು ಕುರ್ಚಿಯಲ್ಲಿ ಸ್ವಲ್ಪ ಮುಂದಕ್ಕೆ ಸರಿದು ಕುಳಿತು, ಒಂದು ಕಾಲನ್ನು ಮುಂದಕ್ಕೆ ನೇರವಾಗಿ ಚಾಚಿ, ಹಿಮ್ಮಡಿಯನ್ನು ನೆಲದ ಮೇಲೆ ಇಟ್ಟಿದ್ದಾರೆ. ಬೆನ್ನು ನೇರವಾಗಿಟ್ಟು, ಸೊಂಟದಿಂದ ಮುಂದಕ್ಕೆ ಬಾಗಿ, ಹಾಗೆಯೇ ಇರುತ್ತಾರೆ.' },
  steps: [
    { en: 'Sit a little forward on a firm chair, not on its edge.', hi: 'मज़बूत कुर्सी पर थोड़ा आगे खिसककर बैठें, पर बिल्कुल किनारे पर नहीं।', kn: 'ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿಯಲ್ಲಿ ಸ್ವಲ್ಪ ಮುಂದಕ್ಕೆ ಸರಿದು ಕುಳಿತುಕೊಳ್ಳಿ. ತೀರಾ ಅಂಚಿನಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಬೇಡಿ.' },
    { en: 'Put one leg out in front, as straight as it goes, heel on the floor, toes up.', hi: 'एक पैर सामने फैलाएँ, जहाँ तक पैर सीधा हो सके। एड़ी ज़मीन पर रहे और पंजा ऊपर की ओर।', kn: 'ಒಂದು ಕಾಲನ್ನು ಮುಂದಕ್ಕೆ ಚಾಚಿ, ಆಗುವಷ್ಟು ನೇರ ಮಾಡಿ. ಹಿಮ್ಮಡಿ ನೆಲದ ಮೇಲಿರಲಿ, ಕಾಲ್ಬೆರಳುಗಳು ಮೇಲಕ್ಕಿರಲಿ.' },
    { en: 'Keep your back straight. Lean forward from the hips.', hi: 'पीठ सीधी रखें और कूल्हों से आगे की ओर झुकें।', kn: 'ಬೆನ್ನು ನೇರವಾಗಿರಲಿ. ಸೊಂಟದಿಂದ ಮುಂದಕ್ಕೆ ಬಾಗಿ.' },
    { en: 'Lean no further once you feel a gentle pull behind the thigh.', hi: 'जाँघ के पीछे हल्का खिंचाव लगे, तो और आगे न झुकें।', kn: 'ತೊಡೆಯ ಹಿಂಭಾಗದಲ್ಲಿ ಸ್ವಲ್ಪ ಎಳೆದಂತೆ ಅನಿಸಿದ ಮೇಲೆ, ಇನ್ನೂ ಮುಂದಕ್ಕೆ ಬಾಗಬೇಡಿ.' },
    { en: 'Stay there and breathe slowly.', hi: 'वहीं रुके रहें और धीरे-धीरे साँस लेते रहें।', kn: 'ಹಾಗೇ ಇದ್ದು, ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ.' },
  ],
  kind: 'stretch',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: ['gastrocnemius'],
    tertiary: [],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'time',
  precautions: ['back-load'],
  how: {
    start: { en: 'Sitting near the front of a firm chair that cannot slide, one foot flat, the other leg out straight on its heel with the toes up, the hands resting on the thighs.' },
    movement: { en: 'The trunk leans forward from the hips, the back straight, until there is a gentle pull behind the straight thigh, and stays.' },
    ranges: {
      'hip.flex': [40, 90],
      'knee.flex': [0, 10],
      'ankle.flex': [-5, 10],
      'spine.flex': [-5, 10],
    },
    tempo: { en: 'About three seconds forward, a long still hold, and three back.' },
    breathing: { en: 'Breathe slowly all through. Never hold the breath.' },
    mistakes: [{ en: 'Rounding the back.' }, { en: 'Bouncing.' }],
    avoid: [{ en: 'Pushing on the knee.' }, { en: 'Going on when it tingles: a pull is right, tingling is not.' }, { en: 'Rounding the back to reach further, above all with osteoporosis.' }],
  },
  sources: drafted(16, 6, 'wyeValley'),
  checked: null,
  movement: 'seated-hamstring-stretch',
};
