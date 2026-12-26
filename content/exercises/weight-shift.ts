import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const WEIGHT_SHIFT: Exercise = {
  id: 'weight-shift',
  version: 1,
  name: { en: 'Moving the weight from side to side', hi: 'शरीर का वज़न एक पैर से दूसरे पैर पर डालना', kn: 'ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನಿಂದ ಇನ್ನೊಂದು ಕಾಲಿಗೆ ಹಾಕುವುದು' },
  otherNames: [{ en: 'Weight shift' }],
  description: { en: 'A person standing at a kitchen counter, both hands on it, moves the weight slowly over one leg and then over the other, both feet staying on the floor.', hi: 'रसोई के स्लैब के सामने खड़े होकर, दोनों हाथ उस पर रखकर, शरीर का वज़न धीरे-धीरे एक पैर पर, फिर दूसरे पैर पर डालना, दोनों पैर ज़मीन पर ही टिकाए रखना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ದೇಹದ ಭಾರವನ್ನು ನಿಧಾನವಾಗಿ ಒಂದು ಕಾಲಿನ ಮೇಲೆ, ನಂತರ ಇನ್ನೊಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕುತ್ತಾರೆ. ಎರಡೂ ಪಾದಗಳು ನೆಲದ ಮೇಲೆಯೇ ಇರುತ್ತವೆ.' },
  steps: [
    { en: 'Have a firm chair just behind you, to sit on if you need it.', hi: 'अपने ठीक पीछे एक मज़बूत कुर्सी रखें, ताकि ज़रूरत पड़ने पर बैठ सकें।', kn: 'ನಿಮ್ಮ ಹಿಂದೆ, ಹತ್ತಿರದಲ್ಲೇ ಒಂದು ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿ ಇರಲಿ. ಬೇಕೆನಿಸಿದರೆ ಅದರಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಬಹುದು.' },
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Keep a little space between your feet. Move your weight slowly over one leg.', hi: 'दोनों पैरों के बीच थोड़ी जगह रखें। शरीर का वज़न धीरे-धीरे एक पैर पर डालें।', kn: 'ಎರಡೂ ಪಾದಗಳ ನಡುವೆ ಸ್ವಲ್ಪ ಜಾಗ ಇರಲಿ. ದೇಹದ ಭಾರವನ್ನು ನಿಧಾನವಾಗಿ ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ.' },
    { en: 'Wait a moment. Both feet stay on the floor.', hi: 'थोड़ा रुकें। दोनों पैर ज़मीन पर ही रहें।', kn: 'ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೇ ಇರಿ. ಎರಡೂ ಪಾದಗಳು ನೆಲದ ಮೇಲೆಯೇ ಇರಲಿ.' },
    { en: 'Now move your weight slowly over the other leg.', hi: 'अब शरीर का वज़न धीरे-धीरे दूसरे पैर पर डालें।', kn: 'ಈಗ ದೇಹದ ಭಾರವನ್ನು ನಿಧಾನವಾಗಿ ಇನ್ನೊಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ.' },
  ],
  kind: 'balance',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-medius'],
    secondary: ['peroneals'],
    tertiary: ['tibialis-anterior', 'gastrocnemius'],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'reps',
  precautions: ['balance'],
  how: {
    start: { en: 'Standing tall with both hands on a kitchen counter or a heavy table, feet hip-width apart, a chair behind.' },
    movement: { en: 'The hips move sideways until most of the weight is over one leg, wait there, and move across to the other. The body stays upright and both feet stay flat.' },
    ranges: {
      'hip.abduct': [-10, 15],
      'knee.flex': [0, 10],
    },
    tempo: { en: 'About two seconds across, one or two there, then to the other side.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Leaning the shoulders over instead of moving the hips.' }, { en: 'Moving fast.' }],
    avoid: [{ en: 'Letting go of the counter.' }, { en: 'Doing it when dizzy, or just after a new blood-pressure medicine.' }, { en: 'Doing it alone the first times.' }],
  },
  sources: drafted(24, 3, 'southampton'),
  checked: null,
  movement: 'weight-shift',
};
