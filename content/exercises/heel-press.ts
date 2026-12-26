import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const HEEL_PRESS: Exercise = {
  id: 'heel-press',
  version: 1,
  name: { en: 'Heel press', hi: 'एड़ी नीचे दबाना', kn: 'ಹಿಮ್ಮಡಿಯನ್ನು ಹಾಸಿಗೆಗೆ ಒತ್ತುವುದು' },
  otherNames: [{ en: 'Hamstring set' }, { en: 'Static hamstrings' }, { en: 'Heel dig' }],
  description: { en: 'A person lying on a bed with one knee a little bent presses the heel of that leg down into the bed without moving the leg, holds, then lets go.', hi: 'बिस्तर पर लेटकर एक घुटना थोड़ा मोड़ना, पैर हिलाए बिना उसी पैर की एड़ी नीचे बिस्तर में दबाना, थोड़ा रुकना, फिर ढीला छोड़ना।', kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಒಂದು ಮೊಣಕಾಲನ್ನು ಸ್ವಲ್ಪ ಮಡಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು, ಕಾಲನ್ನು ಅಲುಗಿಸದೆ ಆ ಕಾಲಿನ ಹಿಮ್ಮಡಿಯನ್ನು ಕೆಳಗೆ ಹಾಸಿಗೆಗೆ ಒತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಸಡಿಲ ಬಿಡುತ್ತಾರೆ.' },
  steps: [
    { en: 'Lie on your back, one knee a little bent, the heel of that leg on the bed.', hi: 'पीठ के बल लेटें। एक घुटना थोड़ा मोड़ें, उसी पैर की एड़ी बिस्तर पर रहे।', kn: 'ಅಂಗಾತ ಮಲಗಿ. ಒಂದು ಮೊಣಕಾಲನ್ನು ಸ್ವಲ್ಪ ಮಡಚಿ, ಆ ಕಾಲಿನ ಹಿಮ್ಮಡಿ ಹಾಸಿಗೆಯ ಮೇಲಿರಲಿ.' },
    { en: 'Pull the toes up towards you.', hi: 'पैर का पंजा ऊपर, अपनी ओर मोड़ें।', kn: 'ಕಾಲ್ಬೆರಳುಗಳು ನಿಮ್ಮ ಕಡೆಗೆ ಬರುವಂತೆ ಪಾದವನ್ನು ಮೇಲಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Press the heel down into the bed until the back of the thigh tightens. The leg does not move.', hi: 'एड़ी को नीचे बिस्तर में दबाएँ, जब तक जाँघ का पिछला हिस्सा कस न जाए। पैर अपनी जगह से न हिले।', kn: 'ತೊಡೆಯ ಹಿಂಭಾಗ ಬಿಗಿಯಾಗುವವರೆಗೆ ಹಿಮ್ಮಡಿಯನ್ನು ಕೆಳಗೆ ಹಾಸಿಗೆಗೆ ಒತ್ತಿ. ಕಾಲು ಅಲುಗಾಡಬಾರದು.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Let go completely.', hi: 'पूरा ढीला छोड़ दें।', kn: 'ಪೂರ್ತಿ ಸಡಿಲ ಬಿಡಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: ['gluteus-maximus'],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back on a firm bed, one knee bent about 20 to 30 degrees, the heel on the bed. The other leg rests straight.' },
    movement: { en: 'The toes come up; then the heel presses down and a little towards the body, as if to bend the knee more, and nothing moves. Then it lets go.' },
    ranges: {
      'knee.flex': [20, 35],
      'hip.flex': [5, 25],
      'ankle.flex': [-15, 10],
    },
    tempo: { en: 'Build the press over a second, hold five seconds, ease it off.' },
    breathing: { en: 'Breathe normally throughout. Never hold the breath.' },
    mistakes: [{ en: 'Holding the breath.' }, { en: 'Sliding the heel or letting the knee straighten.' }, { en: 'Lifting the hips off the bed.' }],
    avoid: [{ en: 'Pressing on into a cramp behind the thigh: let go, then press half as hard.' }, { en: 'Doing it with a strained back of the thigh or a sore heel.' }],
  },
  sources: [
    from('swleoc', 'The start with the knee bent about 20 degrees, the steps, and the back of the thigh tightening (after surgery).'),
    from('northernTrust', 'Pressing as if to bend the knee more, only the heel touching, and 10 holds of 5 to 10 seconds for a worn knee. It has the knee bent about 90 degrees.'),
    from('calderdale', 'The knee kept bent, and 10 holds of 5 seconds (after surgery).'),
    from('worrell', 'That the back of the thigh works harder with the knee bent 30 or 60 degrees than straight, in healthy adults.'),
    ours('That the buttock helps; the easing on and off; the mistake of lifting the hips; the cautions for a cramp, a strain and a sore heel.'),
  ],
  checked: null,
  movement: 'heel-press',
};
