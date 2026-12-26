import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const WALKING: Exercise = {
  id: 'walking',
  version: 1,
  name: { en: 'Walking', hi: 'पैदल चलना', kn: 'ನಡೆಯುವುದು' },
  otherNames: [],
  description: { en: 'A person walks evenly, heel first and then the toes, the arms swinging gently.', hi: 'बाँहें हल्के-हल्के झुलाते हुए एक जैसी चाल से चलना, पहले एड़ी और फिर पंजा ज़मीन पर रखना।', kn: 'ಒಬ್ಬರು ಕೈಗಳನ್ನು ಸಹಜವಾಗಿ ಬೀಸುತ್ತಾ ಒಂದೇ ವೇಗದಲ್ಲಿ ನಡೆಯುತ್ತಾರೆ. ಮೊದಲು ಹಿಮ್ಮಡಿ, ನಂತರ ಪಾದದ ಮುಂಭಾಗ ನೆಲಕ್ಕೆ ತಾಗುತ್ತದೆ.' },
  steps: [
    { en: 'Put on footwear that does not slip. Use your stick or walker if you have one.', hi: 'ऐसे जूते या चप्पल पहनें जो फिसलें नहीं। छड़ी या वॉकर हो, तो उसे लेकर ही चलें।', kn: 'ಜಾರದ ಚಪ್ಪಲಿ ಅಥವಾ ಶೂ ಹಾಕಿಕೊಳ್ಳಿ. ಕೋಲು ಅಥವಾ ವಾಕರ್ ಇದ್ದರೆ, ಅದನ್ನು ಹಿಡಿದುಕೊಂಡೇ ನಡೆಯಿರಿ.' },
    { en: 'Choose a flat way. Keep your body upright and look ahead.', hi: 'समतल रास्ता चुनें। शरीर सीधा रखें और सामने देखें।', kn: 'ಸಮತಟ್ಟಾದ ದಾರಿ ಆರಿಸಿ. ಬೆನ್ನು ನೇರವಾಗಿಟ್ಟುಕೊಂಡು, ಮುಂದೆ ನೋಡುತ್ತಾ ನಡೆಯಿರಿ.' },
    { en: 'Put the heel down first, then push off with the toes.', hi: 'पहले एड़ी ज़मीन पर रखें, फिर पंजे से हल्का ज़ोर लगाकर आगे बढ़ें।', kn: 'ಮೊದಲು ಹಿಮ್ಮಡಿಯನ್ನು ನೆಲಕ್ಕೆ ಊರಿ. ನಂತರ ಕಾಲ್ಬೆರಳುಗಳಿಂದ ನೆಲವನ್ನು ಒತ್ತಿ, ಮುಂದಕ್ಕೆ ಹೆಜ್ಜೆ ಹಾಕಿ.' },
    { en: 'Walk so that you breathe a little faster but can still talk.', hi: 'ऐसी चाल से चलें कि साँस थोड़ी तेज़ हो जाए, पर आप बात कर सकें।', kn: 'ಉಸಿರಾಟ ಸ್ವಲ್ಪ ವೇಗವಾಗುವಷ್ಟು, ಆದರೆ ಮಾತಾಡಲು ಆಗುವಷ್ಟು ವೇಗದಲ್ಲಿ ನಡೆಯಿರಿ.' },
    { en: 'Stop and rest when you need to.', hi: 'जब भी ज़रूरत लगे, रुककर आराम करें।', kn: 'ಬೇಕೆನಿಸಿದಾಗ ನಿಂತು, ದಣಿವಾರಿಸಿಕೊಳ್ಳಿ.' },
  ],
  kind: 'cardio',
  collections: ['physio'],
  muscles: {
    primary: ['gastrocnemius', 'soleus', 'gluteus-medius'],
    secondary: ['vastus-lateralis', 'vastus-medialis', 'gluteus-maximus', 'hamstrings-lateral', 'hamstrings-medial', 'tibialis-anterior'],
    tertiary: ['rectus-femoris', 'hip-flexors', 'erector-spinae'],
  },
  equipment: [],
  position: 'standing',
  dose: 'minutes',
  precautions: ['balance', 'knee-load', 'hip-load'],
  how: {
    start: { en: 'Standing in good footwear on a flat, dry way, with your stick, in the hand opposite the sorer knee, or your walker, if you use one.' },
    movement: { en: 'Each heel lands ahead of the body, the foot rolls down flat, the body passes over it, and the toes push off; the arms swing by themselves.' },
    ranges: {
      'hip.flex': [-22, 30],
      'knee.flex': [0, 60],
      'ankle.flex': [-15, 18],
    },
    tempo: { en: 'An easy, even pace, about 100 steps a minute or slower.' },
    breathing: { en: 'A little faster than at rest, but you can still talk.' },
    mistakes: [{ en: 'Looking down at the feet.' }, { en: 'Steps longer than are comfortable.' }],
    avoid: [{ en: 'Walking barefoot, or on a wet or rough way.' }, { en: 'Going on through sharp or growing pain.' }, { en: 'The hot hours, and going without water. On insulin or sugar-lowering tablets, going out with nothing sweet to hand.' }],
  },
  sources: [
    ...drafted(25, 12),
    {
      title: 'Van Criekinge and others, A full-body motion capture gait dataset of 138 able-bodied adults across the life span and 50 stroke survivors, Scientific Data 10:852, 2023',
      url: 'https://doi.org/10.1038/s41597-023-02767-y',
      gives: 'How the figure walks: the angles of the legs, trunk and arms, the length of the steps and the sway of the hips, as means of its 21 people aged 70 to 80, barefoot at their own comfortable pace. The figure steps a little slower and wider than they did. Public domain (CC0).',
    },
  ],
  checked: null,
  movement: 'walking',
};
