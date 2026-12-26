import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SHORT_ARC_QUAD: Exercise = {
  id: 'short-arc-quad',
  version: 1,
  name: { en: 'Knee straightening over a roll', hi: 'तौलिए पर घुटना सीधा करना', kn: 'ಟವೆಲ್ ಸುರುಳಿ ಮೇಲೆ ಮೊಣಕಾಲು ನೇರ ಮಾಡುವುದು' },
  otherNames: [{ en: 'Short-arc quads' }, { en: 'Inner-range quads' }],
  description: {
    en: 'A person lying on a bed with a rolled towel under one knee lifts the heel until the knee is straight, holds, then lowers it slowly.',
    hi: 'बिस्तर पर लेटकर, एक घुटने के नीचे तौलिए का रोल रखकर, घुटना सीधा होने तक एड़ी उठाना, थोड़ा रुकना, फिर धीरे-धीरे नीचे लाना।',
    kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಮಲಗಿರುವ ಒಬ್ಬರ ಒಂದು ಮೊಣಕಾಲಿನ ಕೆಳಗೆ ಸುತ್ತಿದ ಟವೆಲ್ ಇದೆ. ಅವರು ಮೊಣಕಾಲು ನೇರವಾಗುವವರೆಗೆ ಹಿಮ್ಮಡಿ ಎತ್ತಿ, ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your back, a firm roll under the knee.', hi: 'पीठ के बल लेटें, घुटने के नीचे तौलिए का सख़्त रोल बनाकर रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ, ಮೊಣಕಾಲಿನ ಕೆಳಗೆ ಗಟ್ಟಿಯಾಗಿ ಸುತ್ತಿದ ಟವೆಲ್ ಸುರುಳಿ ಇಡಿ.' },
    { en: 'Lift the heel until the knee is as straight as it goes.', hi: 'एड़ी ऊपर उठाएँ और घुटने को जितना हो सके उतना सीधा करें।', kn: 'ಮೊಣಕಾಲು ಆಗುವಷ್ಟು ನೇರವಾಗುವವರೆಗೆ ಹಿಮ್ಮಡಿಯನ್ನು ಎತ್ತಿ.' },
    { en: 'Keep the back of the knee on the roll.', hi: 'घुटने का पिछला हिस्सा रोल पर ही टिकाए रखें।', kn: 'ಮೊಣಕಾಲಿನ ಹಿಂಭಾಗ ಟವೆಲ್ ಸುರುಳಿಯ ಮೇಲೆಯೇ ಇರಲಿ.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed', 'towel'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, a rolled towel or blanket under the knee, the heel resting.' },
    movement: { en: 'The heel lifts until the knee is as straight as it goes, the thigh staying on the roll.' },
    ranges: {
      'knee.flex': [0, 45],
      'hip.flex': [-5, 30],
    },
    tempo: { en: 'About two seconds up, held five, two down.' },
    breathing: { en: 'Breathe normally. Never hold the breath.' },
    mistakes: [{ en: 'Lifting the thigh off the roll.' }, { en: 'Dropping the heel.' }],
    avoid: [{ en: 'Resting with the roll under the knee afterwards: the knee can stiffen bent.' }],
  },
  sources: drafted(3, 20, 'southampton'),
  checked: null,
  movement: 'short-arc-quad',
};
