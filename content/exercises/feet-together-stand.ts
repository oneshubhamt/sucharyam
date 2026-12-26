import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const FEET_TOGETHER_STAND: Exercise = {
  id: 'feet-together-stand',
  version: 1,
  name: { en: 'Standing with feet together', hi: 'दोनों पैर पास-पास रखकर खड़े रहना', kn: 'ಪಾದಗಳನ್ನು ಜೋಡಿಸಿ ನಿಲ್ಲುವುದು' },
  otherNames: [],
  description: { en: 'A person standing at a kitchen counter, both hands resting on it, brings one foot in beside the other and stands still.', hi: 'रसोई के स्लैब के सामने खड़े होकर, दोनों हाथ उस पर रखकर, एक पैर को दूसरे के पास लाना और बिना हिले खड़े रहना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ಒಂದು ಪಾದವನ್ನು ಇನ್ನೊಂದರ ಪಕ್ಕಕ್ಕೆ ತಂದು, ಅಲುಗಾಡದೆ ನಿಲ್ಲುತ್ತಾರೆ.' },
  steps: [
    { en: 'Have a firm chair just behind you, to sit on if you need it.', hi: 'अपने ठीक पीछे एक मज़बूत कुर्सी रखें, ताकि ज़रूरत पड़ने पर बैठ सकें।', kn: 'ನಿಮ್ಮ ಹಿಂದೆ, ಹತ್ತಿರದಲ್ಲೇ ಒಂದು ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿ ಇರಲಿ. ಬೇಕೆನಿಸಿದರೆ ಅದರಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಬಹುದು.' },
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Bring your feet as close together as is comfortable.', hi: 'दोनों पैर एक-दूसरे के पास लाएँ, जितना आराम से हो सके।', kn: 'ಎರಡೂ ಪಾದಗಳನ್ನು ಒಂದಕ್ಕೊಂದು ಹತ್ತಿರ ತನ್ನಿ, ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ.' },
    { en: 'Stand tall and look ahead.', hi: 'सीधे खड़े रहें और सामने देखें।', kn: 'ನೇರವಾಗಿ ನಿಂತು, ಮುಂದೆ ನೋಡಿ.' },
    { en: 'Stay still. Keep your hands on the counter.', hi: 'बिना हिले खड़े रहें। दोनों हाथ स्लैब पर ही रखें।', kn: 'ಅಲುಗಾಡದೆ ನಿಲ್ಲಿ. ಕೈಗಳು ಕಟ್ಟೆಯ ಮೇಲೆಯೇ ಇರಲಿ.' },
  ],
  kind: 'balance',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-medius'],
    secondary: ['peroneals'],
    tertiary: ['tibialis-anterior', 'soleus'],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'time',
  precautions: ['balance'],
  how: {
    start: { en: 'Standing tall with both hands on a kitchen counter or a heavy table, a chair behind.' },
    movement: { en: 'One foot comes in beside the other, as close as is comfortable, and the body stands still over both.' },
    ranges: {
      'hip.abduct': [-10, 10],
      'knee.flex': [0, 40],
    },
    tempo: { en: 'A small slow step in, then a still hold.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Looking down at the feet.' }, { en: 'Stiffening the knees.' }],
    avoid: [{ en: 'Letting go of the counter altogether.' }, { en: 'Closing the eyes.' }, { en: 'Doing it when dizzy, or just after a new blood-pressure medicine.' }, { en: 'Doing it alone the first times.' }],
  },
  sources: drafted(24, 3, 'oxford'),
  checked: null,
  movement: 'feet-together-stand',
};
