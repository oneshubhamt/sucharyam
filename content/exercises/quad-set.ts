import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const QUAD_SET: Exercise = {
  id: 'quad-set',
  version: 1,
  name: { en: 'Thigh squeeze', hi: 'जाँघ कसना', kn: 'ತೊಡೆ ಬಿಗಿ ಮಾಡುವುದು' },
  otherNames: [{ en: 'Quad set' }, { en: 'Static quads' }],
  description: {
    en: 'A person lying on a bed tightens the front of one thigh, pressing the back of the knee down, holds, then lets go.',
    hi: 'बिस्तर पर लेटकर एक जाँघ का आगे का हिस्सा कसना, घुटने का पिछला हिस्सा नीचे दबाना, थोड़ा रुकना, फिर ढीला छोड़ना।',
    kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಮಲಗಿರುವ ಒಬ್ಬರು ಒಂದು ತೊಡೆಯ ಮುಂಭಾಗವನ್ನು ಬಿಗಿ ಮಾಡಿ, ಮೊಣಕಾಲಿನ ಹಿಂಭಾಗವನ್ನು ಕೆಳಕ್ಕೆ ಒತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಸಡಿಲ ಬಿಡುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Lie on your back, legs straight.', hi: 'पीठ के बल लेटें, दोनों पैर सीधे रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ, ಕಾಲುಗಳು ನೇರವಾಗಿರಲಿ.' },
    { en: 'Pull the toes up towards you.', hi: 'पैर का पंजा ऊपर, अपनी ओर मोड़ें।', kn: 'ಕಾಲ್ಬೆರಳುಗಳು ನಿಮ್ಮ ಕಡೆಗೆ ಬರುವಂತೆ ಪಾದವನ್ನು ಮೇಲಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Tighten the front of the thigh and press the back of the knee down.', hi: 'जाँघ का आगे का हिस्सा कसें और घुटने के पिछले हिस्से को नीचे बिस्तर पर दबाएँ।', kn: 'ತೊಡೆಯ ಮುಂಭಾಗವನ್ನು ಬಿಗಿ ಮಾಡಿ, ಮೊಣಕಾಲಿನ ಹಿಂಭಾಗವನ್ನು ಕೆಳಗೆ ಹಾಸಿಗೆಗೆ ಒತ್ತಿ.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Let go completely.', hi: 'जाँघ को पूरा ढीला छोड़ दें।', kn: 'ಪೂರ್ತಿ ಸಡಿಲ ಬಿಡಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, a pillow under the head, the knee a little bent as it rests.' },
    movement: { en: 'The thigh tightens and the back of the knee presses into the bed, until the knee is as straight as it goes.' },
    ranges: {
      'knee.flex': [0, 16],
      'ankle.flex': [-25, 10],
    },
    tempo: { en: 'Tighten over a second, hold five seconds, let go fully.' },
    breathing: { en: 'Never hold the breath; counting aloud helps.' },
    mistakes: [{ en: 'Holding the breath.' }, { en: 'Lifting the whole leg off the bed.' }],
    avoid: [{ en: 'Forcing a knee that does not straighten: as straight as it goes is enough.' }],
  },
  sources: drafted(1, 27, 'oxford'),
  checked: null,
  movement: 'quad-set',
};
