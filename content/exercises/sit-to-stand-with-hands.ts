import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SIT_TO_STAND_WITH_HANDS: Exercise = {
  id: 'sit-to-stand-with-hands',
  version: 1,
  name: { en: 'Sit to stand, with the hands', hi: 'हाथों के सहारे कुर्सी से उठना-बैठना', kn: 'ಕೈ ಊರಿ ಕುರ್ಚಿಯಿಂದ ಎದ್ದು ನಿಲ್ಲುವುದು' },
  otherNames: [{ en: 'Chair stand, from a high seat' }],
  description: {
    en: 'A person sitting on a raised chair with arm rests leans forward, pushes up with their hands and stands, then reaches back for the arm rests and slowly sits down again.',
    hi: 'हत्थे वाली ऊँची कुर्सी पर बैठे हुए आगे झुकना, हाथों से ज़ोर देकर खड़े होना, फिर हाथ पीछे करके हत्थे पकड़ना और धीरे-धीरे बैठना।',
    kn: 'ಹಿಡಿಕೆ ಇರುವ, ಎತ್ತರ ಮಾಡಿದ ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತಿರುವ ಒಬ್ಬರು ಮುಂದಕ್ಕೆ ಬಾಗಿ, ಕೈ ಊರಿ ಎದ್ದು ನಿಲ್ಲುತ್ತಾರೆ. ನಂತರ ಕೈಗಳನ್ನು ಹಿಂದಕ್ಕೆ ಚಾಚಿ ಕುರ್ಚಿಯ ಹಿಡಿಕೆಗಳನ್ನು ಹಿಡಿದು, ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಕುಳಿತುಕೊಳ್ಳುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Use a firm chair with arm rests, its back against a wall. A firm, flat cushion or a folded blanket raises the seat.', hi: 'हत्थे वाली मज़बूत कुर्सी लें और उसकी पीठ दीवार से सटाकर रखें। सीट ऊँची करने के लिए उस पर सख़्त, सपाट गद्दी या तह किया हुआ कंबल रखें।', kn: 'ಕೈ ಇಡಲು ಹಿಡಿಕೆ ಇರುವ ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿ ಬಳಸಿ, ಅದರ ಬೆನ್ನು ಗೋಡೆಗೆ ತಾಗಿರಲಿ. ಕೂರುವ ಜಾಗ ಎತ್ತರವಾಗಲು ಗಟ್ಟಿಯಾದ, ಸಮತಟ್ಟಾದ ಕುಶನ್ ಅಥವಾ ಮಡಚಿದ ಕಂಬಳಿ ಹಾಕಿ.' },
    { en: 'Hands on the front of the arm rests, lean forward until the nose is over the toes.', hi: 'दोनों हाथ हत्थों के अगले हिस्से पर रखें और इतना आगे झुकें कि नाक पैर की उँगलियों के ठीक ऊपर आ जाए।', kn: 'ಕುರ್ಚಿಯ ಹಿಡಿಕೆಗಳ ಮುಂಭಾಗದಲ್ಲಿ ಕೈಗಳನ್ನು ಇಟ್ಟು, ಮೂಗು ಕಾಲ್ಬೆರಳುಗಳ ನೇರಕ್ಕೆ ಬರುವವರೆಗೆ ಮುಂದಕ್ಕೆ ಬಾಗಿ.' },
    { en: 'Push up, hands on the arm rests until nearly upright, and stand tall.', hi: 'हाथों से हत्थों पर ज़ोर देकर उठें। शरीर लगभग सीधा होने तक हाथ हत्थों पर ही रखें, फिर शरीर पूरा सीधा कर लें।', kn: 'ಹಿಡಿಕೆಗಳನ್ನು ಕೈಗಳಿಂದ ಒತ್ತಿ ಮೇಲೇಳಿ. ಬಹುತೇಕ ನೇರವಾಗುವವರೆಗೆ ಕೈಗಳು ಹಿಡಿಕೆಗಳ ಮೇಲಿರಲಿ, ನಂತರ ನೇರವಾಗಿ ನಿಲ್ಲಿ.' },
    { en: 'Reach back for the arm rests with both hands.', hi: 'दोनों हाथ पीछे ले जाकर हत्थे पकड़ें।', kn: 'ಎರಡೂ ಕೈಗಳನ್ನು ಹಿಂದಕ್ಕೆ ಚಾಚಿ ಕುರ್ಚಿಯ ಹಿಡಿಕೆಗಳನ್ನು ಹಿಡಿಯಿರಿ.' },
    { en: 'Lower slowly, hands pressing all the way, until seated.', hi: 'धीरे-धीरे बैठें। पूरा बैठ जाने तक हाथों से हत्थों पर ज़ोर बनाए रखें।', kn: 'ಪೂರ್ತಿ ಕುಳಿತುಕೊಳ್ಳುವವರೆಗೆ ಹಿಡಿಕೆಗಳನ್ನು ಕೈಗಳಿಂದ ಒತ್ತುತ್ತಲೇ, ನಿಧಾನವಾಗಿ ಕೆಳಗಿಳಿಯಿರಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gluteus-maximus'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial', 'adductors'],
    tertiary: ['erector-spinae', 'soleus', 'triceps'],
  },
  equipment: ['chair', 'blanket'],
  position: 'chair',
  dose: 'reps',
  precautions: ['balance', 'knee-load'],
  how: {
    start: { en: 'Sitting near the front of a firm chair with arm rests, against a wall, the seat raised with a firm, flat cushion or a folded blanket. Feet flat, hip-width apart.' },
    movement: { en: 'The body leans forward from the hips until the weight is over the feet, then hips and knees straighten together, the hands pressing on the arm rests until nearly upright. Down: both hands reach back to the arm rests first, then hips and knees bend slowly, the hands pressing until seated.' },
    ranges: {
      'knee.flex': [0, 100],
      'hip.flex': [-5, 115],
      'ankle.flex': [-5, 20],
      'spine.flex': [0, 12],
    },
    tempo: { en: 'Slow both ways; slower down than up.' },
    breathing: { en: 'Breathe out standing up, in sitting down. Never hold the breath.' },
    mistakes: [{ en: 'Dropping onto the seat.' }, { en: 'Sitting down before both hands are on the arm rests.' }, { en: 'Letting the knees fall inward.' }],
    avoid: [{ en: 'A light plastic chair or one that can slide, a soft cushion, and a low seat: a cot or a low stool is much harder.' }, { en: 'Walking off at once: stand still a moment first.' }],
  },
  sources: drafted(14, 4, 'llt'),
  checked: null,
  variantOf: 'sit-to-stand',
  movement: 'sit-to-stand-with-hands',
};
