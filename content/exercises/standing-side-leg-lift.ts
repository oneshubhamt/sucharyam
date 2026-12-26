import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const STANDING_SIDE_LEG_LIFT: Exercise = {
  id: 'standing-side-leg-lift',
  version: 1,
  name: { en: 'Side leg lift, standing', hi: 'खड़े होकर पैर बाहर की ओर उठाना', kn: 'ನಿಂತು ಕಾಲನ್ನು ಪಕ್ಕಕ್ಕೆ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Hip abduction in standing' }],
  description: { en: 'A person standing with both hands on a kitchen counter puts the weight on one leg, lifts the other out to the side, straight, holds, then lowers it slowly.', hi: 'रसोई के स्लैब पर दोनों हाथ रखकर खड़े-खड़े शरीर का वज़न एक पैर पर डालना, घुटना मोड़े बिना दूसरा पैर बाहर की ओर उठाना, थोड़ा रुकना, फिर धीरे-धीरे नीचे लाना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ಇನ್ನೊಂದು ಕಾಲನ್ನು ಮೊಣಕಾಲು ಮಡಚದೆ ಪಕ್ಕಕ್ಕೆ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.' },
  steps: [
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Put your weight on one leg and stand tall.', hi: 'शरीर का वज़न एक पैर पर डालें और शरीर पूरा सीधा रखें।', kn: 'ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ನೇರವಾಗಿ ನಿಲ್ಲಿ.' },
    { en: 'Lift the other leg out to the side, straight, toes forward, not very high.', hi: 'घुटना मोड़े बिना दूसरा पैर बाहर की ओर उठाएँ, बहुत ऊँचा नहीं। पंजा सामने की ओर रहे।', kn: 'ಇನ್ನೊಂದು ಕಾಲನ್ನು ಮೊಣಕಾಲು ಮಡಚದೆ ಪಕ್ಕಕ್ಕೆ ಎತ್ತಿ, ತುಂಬಾ ಮೇಲಕ್ಕೆ ಬೇಡ. ಕಾಲ್ಬೆರಳುಗಳು ಮುಂದಕ್ಕೆ ಇರಲಿ.' },
    { en: 'Hold for 2.', hi: 'ऐसे ही रुककर 2 तक गिनें।', kn: '2 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-medius'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'reps',
  precautions: ['balance', 'knee-load', 'hip-load'],
  how: {
    start: { en: 'Standing tall, facing a kitchen counter or a heavy table, both hands on it, toes forward, the standing knee not locked.' },
    movement: { en: 'The weight goes over one leg; the other lifts out to the side from the hip, the knee as straight as it goes and the toes forward, and comes down slowly. The body stays upright and still.' },
    ranges: {
      'hip.abduct': [-10, 30],
      'hip.flex': [-5, 10],
      'knee.flex': [0, 10],
    },
    tempo: { en: 'About two seconds up, held one or two, two down.' },
    breathing: { en: 'Breathe out lifting, in lowering. Never hold the breath.' },
    mistakes: [{ en: 'Leaning the body over.' }, { en: 'Turning the foot out.' }, { en: 'Swinging the leg.' }, { en: 'Hitching the hip up.' }],
    avoid: [
      { en: 'Going on when the knee that stands hurts or gives way: it carries the weight. Do it lying instead.' },
      { en: 'Letting go of the counter.' },
      { en: 'Doing it when dizzy.' },
    ],
  },
  sources: [
    from('novaScotia', 'The start, the body not leaning, and 10 times.'),
    from('nia', 'The standing knee a little bent, a hold of 1 second, and the breathing.'),
    from('nhsStrength', 'As far as is comfortable, without leaning.'),
    from('southTees', 'The body still and the leg not swinging.'),
    from('bolgla', 'That the side of the hip works in both legs, and harder in the one that stands.'),
    from('kutzner', 'That standing on one leg loads its knee more than twice as much as standing on two.'),
    ours('How high in degrees; facing the counter for both hands; changing to the lying one when the standing knee hurts.'),
  ],
  checked: null,
  movement: 'standing-side-leg-lift',
};
