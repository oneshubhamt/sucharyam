import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const STANDING_LEG_BACK: Exercise = {
  id: 'standing-leg-back',
  version: 1,
  name: { en: 'Leg back, standing', hi: 'खड़े होकर पैर पीछे की ओर उठाना', kn: 'ನಿಂತು ಕಾಲನ್ನು ಹಿಂದಕ್ಕೆ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Hip extension in standing' }],
  description: { en: 'A person standing with both hands on a kitchen counter puts the weight on one leg, lifts the other back a little, the knee straight, holds, then lowers it slowly.', hi: 'रसोई के स्लैब पर दोनों हाथ रखकर खड़े-खड़े शरीर का वज़न एक पैर पर डालना, घुटना मोड़े बिना दूसरा पैर थोड़ा पीछे की ओर उठाना, थोड़ा रुकना, फिर धीरे-धीरे नीचे लाना।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆಯ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಂತಿರುವ ಒಬ್ಬರು ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ಇನ್ನೊಂದು ಕಾಲನ್ನು ಮೊಣಕಾಲು ಮಡಚದೆ ಸ್ವಲ್ಪ ಹಿಂದಕ್ಕೆ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.' },
  steps: [
    { en: 'Stand with both hands on a counter or a heavy table.', hi: 'खड़े होकर दोनों हाथ रसोई के स्लैब या किसी भारी मेज़ पर रखें।', kn: 'ಅಡುಗೆಮನೆಯ ಕಟ್ಟೆ ಅಥವಾ ಭಾರವಾದ ಮೇಜಿನ ಮೇಲೆ ಎರಡೂ ಕೈ ಇಟ್ಟು ನಿಲ್ಲಿ.' },
    { en: 'Put your weight on one leg and stand tall.', hi: 'शरीर का वज़न एक पैर पर डालें और शरीर पूरा सीधा रखें।', kn: 'ದೇಹದ ಭಾರವನ್ನು ಒಂದು ಕಾಲಿನ ಮೇಲೆ ಹಾಕಿ, ನೇರವಾಗಿ ನಿಲ್ಲಿ.' },
    { en: 'Lift the other leg back a little, the knee straight, without leaning forward.', hi: 'घुटना मोड़े बिना दूसरा पैर थोड़ा पीछे की ओर उठाएँ। शरीर आगे न झुके।', kn: 'ಇನ್ನೊಂದು ಕಾಲನ್ನು ಮೊಣಕಾಲು ಮಡಚದೆ ಸ್ವಲ್ಪ ಹಿಂದಕ್ಕೆ ಎತ್ತಿ. ದೇಹ ಮುಂದಕ್ಕೆ ಬಾಗಬಾರದು.' },
    { en: 'Hold for 2.', hi: 'ऐसे ही रुककर 2 तक गिनें।', kn: '2 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-maximus'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial'],
    tertiary: [],
  },
  equipment: ['counter'],
  position: 'standing',
  dose: 'reps',
  precautions: ['balance', 'knee-load', 'hip-load', 'back-load'],
  how: {
    start: { en: 'Standing tall, facing a kitchen counter or a heavy table, both hands on it, toes forward, the standing knee not locked.' },
    movement: { en: 'The weight goes over one leg; the other goes straight back a little from the hip, the buttock tight and the knee as straight as it goes, and comes back slowly. The body stays upright.' },
    ranges: {
      'hip.flex': [-15, 10],
      'knee.flex': [0, 10],
    },
    tempo: { en: 'About two seconds back, held one or two, two down.' },
    breathing: { en: 'Breathe out going back, in lowering. Never hold the breath.' },
    mistakes: [{ en: 'Leaning forward.' }, { en: 'Arching the back to go further.' }, { en: 'Bending the knee.' }],
    avoid: [
      { en: 'Going so far that the back arches or hurts: it is a small movement.' },
      { en: 'Going on when the knee that stands hurts or gives way: it carries the weight. Do the buttock squeeze lying instead.' },
      { en: 'Doing it soon after a hip replacement, until the surgeon allows the leg to go back.' },
      { en: 'Letting go of the counter.' },
      { en: 'Doing it when dizzy.' },
    ],
  },
  sources: [
    from('versusArthritis', 'That it suits people waiting for a hip replacement (its knee page does not have it), not leaning forward, and 10 times.'),
    from('westernTrust', 'That it is a small movement, hips and toes facing forward, and 10 times.'),
    from('nia', 'The standing knee a little bent, the knee of the moving leg straight, a hold of 1 second, and the breathing.'),
    from('nhsStrength', 'Not arching the back.'),
    from('cdcJoints', 'That a hip goes back only about 13 to 17 degrees at this age.'),
    from('kutzner', 'That standing on one leg loads its knee more than twice as much as standing on two.'),
    from('gbmcHip', 'That the leg must not go back after some hip replacements.'),
    ours('How far in degrees; what to do when the back or the standing knee hurts.'),
  ],
  checked: null,
  movement: 'standing-leg-back',
};
