import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const HEEL_ON_A_ROLL: Exercise = {
  id: 'heel-on-a-roll',
  version: 1,
  name: { en: 'Heel on a roll, press the knee down', hi: 'तौलिए के रोल पर एड़ी रखकर घुटना नीचे दबाना', kn: 'ಟವೆಲ್ ಸುರುಳಿಯ ಮೇಲೆ ಹಿಮ್ಮಡಿ ಇಟ್ಟು ಮೊಣಕಾಲನ್ನು ಕೆಳಕ್ಕೆ ಒತ್ತುವುದು' },
  otherNames: [{ en: 'Heel prop with a thigh squeeze' }, { en: 'Static quads with a heel prop' }],
  description: { en: 'A person lying on a bed with one heel on a rolled towel and nothing under the knee tightens the thigh, pressing the back of the knee down, holds, then lets go.', hi: 'बिस्तर पर लेटकर एक एड़ी तौलिए के रोल पर रखना, घुटने के नीचे कुछ न रखना, जाँघ कसकर घुटने का पिछला हिस्सा नीचे दबाना, थोड़ा रुकना, फिर ढीला छोड़ना।', kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಮಲಗಿರುವ ಒಬ್ಬರು ಒಂದು ಹಿಮ್ಮಡಿಯನ್ನು ಟವೆಲ್ ಸುರುಳಿಯ ಮೇಲೆ ಇಟ್ಟಿದ್ದಾರೆ, ಮೊಣಕಾಲಿನ ಕೆಳಗೆ ಏನೂ ಇಲ್ಲ. ತೊಡೆಯನ್ನು ಬಿಗಿ ಮಾಡಿ, ಮೊಣಕಾಲಿನ ಹಿಂಭಾಗವನ್ನು ಕೆಳಕ್ಕೆ ಒತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಸಡಿಲ ಬಿಡುತ್ತಾರೆ.' },
  steps: [
    { en: 'Lie on your back, a firm roll under one heel and nothing under the knee.', hi: 'पीठ के बल लेटें। एक एड़ी के नीचे तौलिए का सख़्त रोल बनाकर रखें, घुटने के नीचे कुछ न रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ. ಒಂದು ಹಿಮ್ಮಡಿಯ ಕೆಳಗೆ ಗಟ್ಟಿಯಾಗಿ ಸುತ್ತಿದ ಟವೆಲ್ ಸುರುಳಿ ಇಡಿ. ಮೊಣಕಾಲಿನ ಕೆಳಗೆ ಏನೂ ಇಡಬೇಡಿ.' },
    { en: 'Pull the toes up towards you.', hi: 'पैर का पंजा ऊपर, अपनी ओर मोड़ें।', kn: 'ಕಾಲ್ಬೆರಳುಗಳು ನಿಮ್ಮ ಕಡೆಗೆ ಬರುವಂತೆ ಪಾದವನ್ನು ಮೇಲಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Tighten the front of the thigh and press the back of the knee down.', hi: 'जाँघ का आगे का हिस्सा कसें और घुटने के पिछले हिस्से को नीचे बिस्तर पर दबाएँ।', kn: 'ತೊಡೆಯ ಮುಂಭಾಗವನ್ನು ಬಿಗಿ ಮಾಡಿ, ಮೊಣಕಾಲಿನ ಹಿಂಭಾಗವನ್ನು ಕೆಳಗೆ ಹಾಸಿಗೆಗೆ ಒತ್ತಿ.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Let go completely.', hi: 'पूरा ढीला छोड़ दें।', kn: 'ಪೂರ್ತಿ ಸಡಿಲ ಬಿಡಿ.' },
  ],
  kind: 'mobility',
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
    start: { en: 'Lying on the back or sitting up on a firm bed, the leg straight in front, the heel on a rolled towel, nothing under the knee. The other leg rests.' },
    movement: { en: 'The thigh tightens and the back of the knee goes down towards the bed, as straight as it goes, the heel staying on the roll. Then the thigh lets go and the knee rests a little bent.' },
    ranges: {
      'knee.flex': [0, 20],
      'ankle.flex': [-20, 10],
    },
    tempo: { en: 'Tighten over a second or two, hold five seconds, let go fully for a few seconds.' },
    breathing: { en: 'Breathe normally throughout. Never hold the breath.' },
    mistakes: [{ en: 'Holding the breath.' }, { en: 'Something under the knee.' }, { en: 'Lifting the heel off the roll.' }],
    avoid: [
      { en: 'Forcing a knee that does not straighten: as straight as it goes is enough.' },
      { en: 'Pushing on the knee with the hands, or a weight on it.' },
      { en: 'Going on when it aches behind the knee more than a stretch does.' },
      { en: 'Doing it with a knee that bends backwards.' },
      { en: 'A sore heel, or a foot that does not feel well (diabetes): look at the skin of the heel afterwards.' },
    ],
  },
  sources: [
    from('southampton', 'The heel on a rolled towel, pressing the knee towards the bed, 10 times with a hold of 5 seconds before surgery, and the few seconds of rest between. It has the person sitting up.'),
    from('calderdale', 'The same press with the heel propped, 10 holds of 5 seconds, three times a day (after surgery); and, of a longer heel prop in a chair, that a weight is only for a physiotherapist to add.'),
    from('plymouth', 'Nothing under the knee.'),
    from('camc', 'Not holding the breath.'),
    ours('Stopping when it aches more than a stretch does. Lying rather than sitting; the toes up; the angles; the roll under the heel rather than just above it; the cautions for a knee that bends backwards, and for a sore or numb heel.'),
  ],
  checked: null,
  movement: 'heel-on-a-roll',
};
