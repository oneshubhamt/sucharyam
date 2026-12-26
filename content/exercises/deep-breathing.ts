import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const DEEP_BREATHING: Exercise = {
  id: 'deep-breathing',
  version: 1,
  name: { en: 'Belly breathing', hi: 'पेट से साँस लेना', kn: 'ಹೊಟ್ಟೆಯಿಂದ ಉಸಿರಾಡುವುದು' },
  otherNames: [{ en: 'Deep breathing' }, { en: 'Diaphragmatic breathing' }],
  description: { en: 'A person lying on a bed with both knees bent, one hand on the belly and one on the chest, breathes in gently so that the belly rises, then breathes out slowly.', hi: 'बिस्तर पर दोनों घुटने मोड़कर लेटना, एक हाथ पेट पर और एक छाती पर रखना, आराम से साँस लेना ताकि पेट ऊपर उठे, फिर धीरे-धीरे साँस छोड़ना।', kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಎರಡೂ ಮೊಣಕಾಲು ಮಡಚಿ ಮಲಗಿರುವ ಒಬ್ಬರು ಒಂದು ಕೈಯನ್ನು ಹೊಟ್ಟೆಯ ಮೇಲೆ, ಇನ್ನೊಂದನ್ನು ಎದೆಯ ಮೇಲೆ ಇಟ್ಟಿದ್ದಾರೆ. ಹೊಟ್ಟೆ ಮೇಲೇರುವಂತೆ ಮೆಲ್ಲಗೆ ಉಸಿರು ತೆಗೆದುಕೊಂಡು, ನಂತರ ನಿಧಾನವಾಗಿ ಉಸಿರು ಬಿಡುತ್ತಾರೆ.' },
  steps: [
    { en: 'Lie on your back, knees bent, feet flat. If lying makes you breathless, do it sitting.', hi: 'पीठ के बल लेटें, दोनों घुटने मोड़ें और तलवे बिस्तर पर टिकाएँ। लेटने से साँस फूले तो बैठकर करें।', kn: 'ಅಂಗಾತ ಮಲಗಿ. ಎರಡೂ ಮೊಣಕಾಲು ಮಡಚಿ, ಪಾದಗಳನ್ನು ಹಾಸಿಗೆಯ ಮೇಲೆ ಪೂರ್ತಿ ಊರಿ. ಮಲಗಿದಾಗ ಉಸಿರಾಡಲು ಕಷ್ಟವಾದರೆ, ಕುಳಿತು ಮಾಡಿ.' },
    { en: 'Put one hand on your belly and the other on your chest.', hi: 'एक हाथ पेट पर रखें और दूसरा छाती पर।', kn: 'ಒಂದು ಕೈಯನ್ನು ಹೊಟ್ಟೆಯ ಮೇಲೆ, ಇನ್ನೊಂದನ್ನು ಎದೆಯ ಮೇಲೆ ಇಡಿ.' },
    { en: 'Breathe in gently through your nose. The belly rises, the chest hardly moves.', hi: 'नाक से आराम से साँस लें। पेट ऊपर उठे, छाती बहुत कम हिले।', kn: 'ಮೂಗಿನಿಂದ ಮೆಲ್ಲಗೆ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ಹೊಟ್ಟೆ ಮೇಲೇರುತ್ತದೆ, ಎದೆ ಹೆಚ್ಚು ಅಲುಗಾಡುವುದಿಲ್ಲ.' },
    { en: 'Breathe out slowly through your mouth, lips nearly closed. The belly sinks.', hi: 'होंठ थोड़े-से खुले रखकर मुँह से धीरे-धीरे साँस छोड़ें। पेट नीचे जाएगा।', kn: 'ತುಟಿಗಳನ್ನು ಸ್ವಲ್ಪವೇ ತೆರೆದು, ಬಾಯಿಯಿಂದ ನಿಧಾನವಾಗಿ ಉಸಿರು ಬಿಡಿ. ಹೊಟ್ಟೆ ಕೆಳಗಿಳಿಯುತ್ತದೆ.' },
    { en: 'If you feel dizzy, stop and breathe as usual.', hi: 'चक्कर आए तो कसरत रोक दें और हमेशा की तरह साँस लें।', kn: 'ತಲೆ ಸುತ್ತಿದರೆ ನಿಲ್ಲಿಸಿ, ಎಂದಿನಂತೆ ಉಸಿರಾಡಿ.' },
  ],
  kind: 'breathing',
  collections: ['physio'],
  muscles: {
    primary: ['diaphragm'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed'],
  position: 'lying',
  dose: 'reps',
  precautions: [],
  how: {
    start: { en: 'Lying on the back, a pillow under the head, both knees bent, one hand on the upper chest and the other just below the ribs, the shoulders loose. Sitting is as good.' },
    movement: { en: 'Breathing in, the belly and the hand on it rise gently, and the hand on the chest stays nearly still. Breathing out, slowly and for a little longer, they sink.' },
    ranges: {
      'knee.flex': [70, 100],
      'hip.flex': [35, 65],
    },
    tempo: { en: 'About four seconds in and five or six out, without holding the breath between.' },
    breathing: { en: 'In through the nose, out through lips nearly closed. Gentle, not as deep as possible.' },
    mistakes: [{ en: 'Lifting the chest or the shoulders.' }, { en: 'Pushing the belly out.' }, { en: 'Very big or fast breaths.' }],
    avoid: [
      { en: 'Going on when dizzy or tingling: stop, breathe as usual, and get up only when it has passed.' },
      { en: 'Lying flat when that makes the breath short: sit instead.' },
      { en: 'Starting it with asthma or lung disease (COPD) without asking the doctor or physiotherapist first.' },
      { en: 'More than 10 breaths at a time to begin with.' },
    ],
  },
  sources: [
    from('royalBerkshire', 'The start, the steps, sitting instead, the lips nearly closed, and 4 seconds in and 6 out.'),
    from('clevelandBreathing', 'The place of the hands, the steps, and that the belly rises while the chest stays nearly still; and that someone with asthma or lung disease asks first.'),
    from('ruhBath', '4 seconds in and 5 out, and not pushing the belly out. It asks for at least 10 breaths, three times a day.'),
    from('cambridgeBreathing', 'A gentle rise and no big breaths, the shoulders loose, and that the diaphragm does the work.'),
    from('huddersfield', 'What to do when dizzy.'),
    from('guys', 'That breathing too fast or too deep brings dizziness and tingling.'),
    ours('Stopping at 10 breaths to begin with, against dizziness; sitting for someone short of breath lying flat; the angle of the knees.'),
  ],
  checked: null,
  movement: 'deep-breathing',
};
