import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const ONE_FOOT_IN_FRONT: Exercise = {
  id: 'one-foot-in-front',
  version: 1,
  name: { en: 'Standing with one foot in front', hi: 'एक पैर आगे रखकर खड़े रहना', kn: 'ಒಂದು ಪಾದ ಮುಂದಿಟ್ಟು ನಿಲ್ಲುವುದು' },
  otherNames: [{ en: 'Tandem stand' }],
  description: { en: 'A person standing at a kitchen counter, both hands resting on it, puts one foot in front of the other and stands still.', hi: 'रसोई के स्लैब के सामने खड़े होकर, दोनों हाथ उस पर रखकर, एक पैर दूसरे के आगे रखना और बिना हिले खड़े रहना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ಒಂದು ಪಾದವನ್ನು ಇನ್ನೊಂದರ ಮುಂದೆ ಇಟ್ಟು, ಅಲುಗಾಡದೆ ನಿಲ್ಲುತ್ತಾರೆ.' },
  steps: [
    { en: 'Have a firm chair just behind you, to sit on if you need it.', hi: 'अपने ठीक पीछे एक मज़बूत कुर्सी रखें, ताकि ज़रूरत पड़ने पर बैठ सकें।', kn: 'ನಿಮ್ಮ ಹಿಂದೆ, ಹತ್ತಿರದಲ್ಲೇ ಒಂದು ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿ ಇರಲಿ. ಬೇಕೆನಿಸಿದರೆ ಅದರಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಬಹುದು.' },
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Put one foot in front of the other, its heel close to the toes of the other foot.', hi: 'एक पैर दूसरे पैर के आगे रखें। आगे वाले पैर की एड़ी, पीछे वाले पैर की उँगलियों के पास रहे।', kn: 'ಒಂದು ಪಾದವನ್ನು ಇನ್ನೊಂದು ಪಾದದ ಮುಂದೆ ಇಡಿ. ಮುಂದೆ ಇರುವ ಪಾದದ ಹಿಮ್ಮಡಿ, ಹಿಂದೆ ಇರುವ ಪಾದದ ಬೆರಳುಗಳ ಹತ್ತಿರ ಇರಲಿ.' },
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
    start: { en: 'Standing tall with both hands on a kitchen counter or a heavy table, a small step back from it, a chair behind.' },
    movement: { en: 'One foot steps forward until its heel is just in front of the other foot, nearly in one line, and the body stands still over both.' },
    ranges: {
      'hip.flex': [-20, 40],
      'hip.abduct': [-10, 10],
      'knee.flex': [0, 40],
    },
    tempo: { en: 'A small slow step forward, then a still hold.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Looking down at the feet.' }, { en: 'Leaning on the counter.' }],
    avoid: [{ en: 'Letting go of the counter altogether.' }, { en: 'Closing the eyes.' }, { en: 'Doing it when dizzy, or just after a new blood-pressure medicine.' }, { en: 'Doing it alone the first times.' }],
  },
  sources: drafted(24, 3, 'oxford', 'otago'),
  checked: null,
  movement: 'one-foot-in-front',
};
