import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const CALF_STRETCH: Exercise = {
  id: 'calf-stretch',
  version: 1,
  name: { en: 'Calf stretch', hi: 'पिंडली का खिंचाव', kn: 'ಮೀನಖಂಡದ ಸ್ನಾಯು ಹಿಗ್ಗಿಸುವುದು' },
  otherNames: [],
  description: { en: 'A person with both hands on a wall, one foot well behind the other, bends the front knee and brings the whole body towards the wall, the back heel staying down.', hi: 'दोनों हाथ दीवार पर और एक पैर दूसरे से काफ़ी पीछे रखकर, आगे वाला घुटना मोड़ते हुए पूरा शरीर दीवार की ओर लाना, पीछे वाली एड़ी ज़मीन पर टिकाए रखना।', kn: 'ಗೋಡೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು, ಒಂದು ಪಾದವನ್ನು ಸಾಕಷ್ಟು ಹಿಂದೆ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು, ಮುಂದೆ ಇರುವ ಕಾಲಿನ ಮೊಣಕಾಲು ಮಡಚಿ ಇಡೀ ದೇಹವನ್ನು ಗೋಡೆಯ ಕಡೆಗೆ ತರುತ್ತಾರೆ. ಹಿಂದೆ ಇರುವ ಕಾಲಿನ ಹಿಮ್ಮಡಿ ನೆಲದ ಮೇಲೆಯೇ ಇರುತ್ತದೆ.' },
  steps: [
    { en: 'Stand with both hands on a wall.', hi: 'दीवार के सामने खड़े होकर दोनों हाथ दीवार पर रखें।', kn: 'ಗೋಡೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Put one foot well behind the other, both pointing forward.', hi: 'एक पैर दूसरे से काफ़ी पीछे रखें। दोनों पंजे सीधे दीवार की ओर रहें।', kn: 'ಒಂದು ಪಾದವನ್ನು ಇನ್ನೊಂದಕ್ಕಿಂತ ಸಾಕಷ್ಟು ಹಿಂದೆ ಇಡಿ. ಎರಡೂ ಪಾದಗಳ ಬೆರಳುಗಳು ಗೋಡೆಯ ಕಡೆಗೆ ಇರಲಿ.' },
    { en: 'Without moving your feet, bend the front knee and bring your whole body towards the wall.', hi: 'पैर हटाए बिना, आगे वाला घुटना मोड़ें और पूरा शरीर दीवार की ओर लाएँ।', kn: 'ಪಾದಗಳನ್ನು ಅಲುಗಿಸದೆ, ಮುಂದೆ ಇರುವ ಕಾಲಿನ ಮೊಣಕಾಲು ಮಡಚಿ, ಇಡೀ ದೇಹವನ್ನು ಗೋಡೆಯ ಕಡೆಗೆ ತನ್ನಿ.' },
    { en: 'Keep the back knee straight and the back heel down.', hi: 'पीछे वाला घुटना सीधा रखें और पीछे वाली एड़ी ज़मीन पर टिकाए रखें।', kn: 'ಹಿಂದೆ ಇರುವ ಕಾಲಿನ ಮೊಣಕಾಲು ನೇರವಾಗಿರಲಿ, ಆ ಕಾಲಿನ ಹಿಮ್ಮಡಿ ನೆಲದ ಮೇಲೆಯೇ ಇರಲಿ.' },
    { en: 'You should feel a gentle pull in the calf of the back leg. Stay there and breathe slowly.', hi: 'पीछे वाले पैर की पिंडली में हल्का खिंचाव लगना चाहिए। वहीं रुके रहें और धीरे-धीरे साँस लेते रहें।', kn: 'ಹಿಂದೆ ಇರುವ ಕಾಲಿನ ಮೀನಖಂಡದಲ್ಲಿ ಸ್ವಲ್ಪ ಎಳೆದಂತೆ ಅನಿಸಬೇಕು. ಹಾಗೇ ಇದ್ದು, ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ.' },
  ],
  kind: 'stretch',
  collections: ['physio'],
  muscles: {
    primary: ['gastrocnemius'],
    secondary: ['soleus'],
    tertiary: [],
  },
  equipment: [],
  position: 'standing',
  dose: 'time',
  precautions: ['balance'],
  how: {
    start: { en: 'Standing on a dry floor with both hands flat on a wall, one foot well behind the other, both feet pointing forward.' },
    movement: { en: 'The front knee bends and the body leans towards the wall, the back knee straight and its heel down, until there is a gentle pull in the back calf, and stays.' },
    ranges: {
      'ankle.flex': [0, 20],
      'knee.flex': [0, 8],
      'hip.flex': [-20, 10],
    },
    tempo: { en: 'About two and a half seconds in, a long still hold, and two and a half back.' },
    breathing: { en: 'Breathe slowly all through. Never hold the breath.' },
    mistakes: [{ en: 'Letting the back heel lift.' }, { en: 'Turning the back foot out.' }, { en: 'Bending the back knee.' }],
    avoid: [{ en: 'Bouncing.' }, { en: 'A wet or slippery floor.' }],
  },
  sources: drafted(18, 3, 'aaos'),
  checked: null,
  movement: 'calf-stretch',
};
