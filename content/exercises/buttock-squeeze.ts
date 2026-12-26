import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const BUTTOCK_SQUEEZE: Exercise = {
  id: 'buttock-squeeze',
  version: 1,
  name: { en: 'Buttock squeeze', hi: 'कूल्हे कसना', kn: 'ಪೃಷ್ಠ ಬಿಗಿ ಮಾಡುವುದು' },
  otherNames: [{ en: 'Gluteal set' }, { en: 'Static glutes' }],
  description: { en: 'A person lying on a bed, legs straight, tightens both buttocks together, holds, then lets go.', hi: 'बिस्तर पर पीठ के बल लेटकर, घुटने मोड़े बिना, दोनों कूल्हे एक साथ कसना, थोड़ा रुकना, फिर ढीला छोड़ना।', kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಕಾಲುಗಳನ್ನು ನೇರವಾಗಿ ಚಾಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಪೃಷ್ಠದ ಎರಡೂ ಬದಿಗಳನ್ನು ಒಟ್ಟಿಗೆ ಬಿಗಿ ಮಾಡುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ಸಡಿಲ ಬಿಡುತ್ತಾರೆ.' },
  steps: [
    { en: 'Lie on your back, legs straight.', hi: 'पीठ के बल लेटें, दोनों पैर सीधे रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ, ಕಾಲುಗಳು ನೇರವಾಗಿರಲಿ.' },
    { en: 'Tighten the buttocks.', hi: 'कूल्हे कसें।', kn: 'ಪೃಷ್ಠವನ್ನು ಬಿಗಿ ಮಾಡಿ.' },
    { en: 'A firm squeeze is enough, not as hard as you can.', hi: 'मज़बूती से कसना काफ़ी है, पूरा ज़ोर न लगाएँ।', kn: 'ಚೆನ್ನಾಗಿ ಬಿಗಿಯಾದರೆ ಸಾಕು, ಪೂರ್ತಿ ಬಲ ಹಾಕಬೇಡಿ.' },
    { en: 'Hold for 5, breathing normally.', hi: 'ऐसे ही रुककर 5 तक गिनें, साँस सामान्य चलने दें।', kn: '5 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ, ಉಸಿರಾಟ ಎಂದಿನಂತೆ ಇರಲಿ.' },
    { en: 'Let go completely.', hi: 'पूरा ढीला छोड़ दें।', kn: 'ಪೂರ್ತಿ ಸಡಿಲ ಬಿಡಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-maximus'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Lying on the back, legs straight, or a pillow under the knees if the back hurts. Sitting works too, less well.' },
    movement: { en: 'Both buttocks tighten together and stay tight. Nothing else moves, but for the feet turning out a little.' },
    ranges: {
      'hip.flex': [-5, 10],
      'hip.rotate': [0, 20],
    },
    tempo: { en: 'Tighten over a second, hold five seconds, let go fully.' },
    breathing: { en: 'Breathe normally throughout. Never hold the breath.' },
    mistakes: [{ en: 'Holding the breath.' }, { en: 'Squeezing as hard as possible.' }, { en: 'Arching the back or pushing with the heels.' }],
    avoid: [{ en: 'Straining with high blood pressure: a hard squeeze with the breath held pushes it up.' }],
  },
  sources: [
    from('cambridgeHip', 'Lying or sitting, the steps, and 10 times with a hold of 5 seconds.'),
    from('britishColumbia', 'The legs straight, a pillow under the knees for a sore back, and a gentle squeeze.'),
    from('versusArthritis', 'That it suits people waiting for a knee replacement; it has them sitting up with the legs out, 5 times, with holds of 5 to 10 seconds.'),
    from('camc', 'Not holding the breath.'),
    from('gluteEmg', 'That squeezing as hard as possible, standing, works the buttock hard, in healthy adults. Ours is gentler, so it works it less.'),
    from('worrell', 'That the buttock works hardest with the hip straight, so lying more than sitting.'),
    from('squeezes', 'That holds of 5 seconds, as hard as possible, sitting, 15 minutes a day for 8 weeks, made the hips stronger, as much as bridges did, in healthy young adults. Ours is gentler and shorter.'),
    from('harvard', 'That a hard effort with the breath held pushes the blood pressure up.'),
    ours('Firm rather than gentle or as hard as possible, since sources differ; arching the back and pushing with the heels as mistakes.'),
  ],
  checked: null,
  movement: 'buttock-squeeze',
};
