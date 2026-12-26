import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const STANDING_HEEL_LIFT: Exercise = {
  id: 'standing-heel-lift',
  version: 1,
  name: { en: 'Heel lift behind, standing', hi: 'खड़े होकर एड़ी पीछे उठाना', kn: 'ನಿಂತು ಹಿಮ್ಮಡಿಯನ್ನು ಹಿಂದಕ್ಕೆ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Hamstring curl, standing' }, { en: 'Standing knee flexion' }],
  description: { en: 'A person standing with both hands on a kitchen counter puts the weight on one leg, bends the other knee so that the heel comes up behind, holds, then lowers the foot slowly.', hi: 'रसोई के स्लैब पर दोनों हाथ रखकर खड़े-खड़े शरीर का वज़न एक पैर पर डालना, दूसरा घुटना मोड़कर एड़ी पीछे की ओर ऊपर उठाना, थोड़ा रुकना, फिर पैर धीरे-धीरे नीचे लाना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ಇನ್ನೊಂದು ಮೊಣಕಾಲು ಮಡಚಿ ಹಿಮ್ಮಡಿಯನ್ನು ಹಿಂದಕ್ಕೆ ಮೇಲೆತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಪಾದವನ್ನು ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.' },
  steps: [
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Put your weight on one leg and stand tall.', hi: 'शरीर का वज़न एक पैर पर डालें और शरीर पूरा सीधा रखें।', kn: 'ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ನೇರವಾಗಿ ನಿಲ್ಲಿ.' },
    { en: 'Bend the other knee and lift the heel up behind you, as far as is comfortable, the knees side by side.', hi: 'दूसरा घुटना मोड़ें और एड़ी को पीछे की ओर ऊपर उठाएँ, जितना आराम से हो सके। दोनों घुटने अगल-बगल रहें।', kn: 'ಇನ್ನೊಂದು ಮೊಣಕಾಲು ಮಡಚಿ, ಹಿಮ್ಮಡಿಯನ್ನು ಹಿಂದಕ್ಕೆ ಮೇಲೆತ್ತಿ, ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ. ಎರಡೂ ಮೊಣಕಾಲುಗಳು ಅಕ್ಕಪಕ್ಕ ಇರಲಿ.' },
    { en: 'Hold for 2.', hi: 'ऐसे ही रुककर 2 तक गिनें।', kn: '2 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: ['gastrocnemius'],
    tertiary: [],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'reps',
  precautions: ['balance', 'knee-load', 'hip-load'],
  how: {
    start: { en: 'Standing tall, facing a kitchen counter or a heavy table, both hands on it, the knees side by side, the standing knee not locked.' },
    movement: { en: 'The weight goes over one leg; the other knee bends and the heel comes up behind, as far as is comfortable, the thigh staying still beside the other. The foot comes down slowly.' },
    ranges: {
      'knee.flex': [0, 90],
      'hip.flex': [-5, 10],
    },
    tempo: { en: 'About two seconds up, held one or two, two or more down.' },
    breathing: { en: 'Breathe out lifting, in lowering. Never hold the breath.' },
    mistakes: [{ en: 'Letting the thigh swing forward or back.' }, { en: 'Dropping the foot.' }, { en: 'Leaning forward.' }],
    avoid: [
      { en: 'Forcing the bend into pain.' },
      { en: 'Going on when the knee that stands hurts or gives way: it carries the weight. Do the heel press lying instead.' },
      { en: 'Going on into a cramp behind the thigh: put the foot down and rest, then lift half as high.' },
      { en: 'Letting go of the counter.' },
      { en: 'Doing it when dizzy.' },
    ],
  },
  sources: [
    from('southampton', 'The steps, the knees side by side and the slow lowering.'),
    from('novaScotia', 'The thigh staying still, and 10 times.'),
    from('otago', 'The support, the back of the thigh working, and 10 times.'),
    from('aaos', 'The knees close together, and not forcing the bend into pain.'),
    from('concord', 'A hold of 1 second.'),
    from('kutzner', 'That standing on one leg loads its knee more than twice as much as standing on two.'),
    ours('How far in degrees; that the calf helps; dropping the foot and leaning as mistakes; what to do for a cramp, and when the standing knee hurts.'),
  ],
  checked: null,
  movement: 'standing-heel-lift',
};
