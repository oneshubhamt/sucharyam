import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const LYING_LEG_SLIDE: Exercise = {
  id: 'lying-leg-slide',
  version: 1,
  name: { en: 'Lying leg slide', hi: 'लेटकर पैर बाहर की ओर सरकाना', kn: 'ಮಲಗಿ ಕಾಲನ್ನು ಪಕ್ಕಕ್ಕೆ ಜಾರಿಸುವುದು' },
  otherNames: [{ en: 'Hip abduction in lying' }],
  description: { en: 'A person lying on a bed slides one straight leg out to the side on a cloth, then slides it slowly back to the middle.', hi: 'बिस्तर पर लेटकर, घुटना मोड़े बिना, एक पैर को कपड़े पर बाहर की ओर सरकाना, फिर धीरे-धीरे सरकाकर वापस बीच में लाना।', kn: 'ಹಾಸಿಗೆಯ ಮೇಲೆ ಮಲಗಿರುವ ಒಬ್ಬರು ಮೊಣಕಾಲು ಮಡಚದೆ ಒಂದು ಕಾಲನ್ನು ಬಟ್ಟೆಯ ಮೇಲೆ ಪಕ್ಕಕ್ಕೆ ಜಾರಿಸಿ, ನಂತರ ನಿಧಾನವಾಗಿ ಮಧ್ಯಕ್ಕೆ ವಾಪಸ್ ತರುತ್ತಾರೆ.' },
  steps: [
    { en: 'Lie on your back, a smooth cloth under the heel.', hi: 'पीठ के बल लेटें, एड़ी के नीचे चिकना कपड़ा रखें।', kn: 'ಅಂಗಾತ ಮಲಗಿ, ಹಿಮ್ಮಡಿಯ ಕೆಳಗೆ ನುಣುಪಾದ ಬಟ್ಟೆ ಇರಲಿ.' },
    { en: 'Keep the leg straight, toes pointing to the ceiling.', hi: 'घुटना न मोड़ें, पैर की उँगलियाँ छत की ओर रहें।', kn: 'ಮೊಣಕಾಲು ಮಡಚಬೇಡಿ, ಕಾಲ್ಬೆರಳುಗಳು ಮೇಲಕ್ಕೆ ಚಾವಣಿಯ ಕಡೆಗೆ ಇರಲಿ.' },
    { en: 'Slide the leg out to the side, as far as is comfortable, the heel staying on the bed.', hi: 'पैर को बाहर की ओर सरकाएँ, जितना आराम से हो सके। एड़ी बिस्तर पर ही रहे।', kn: 'ಕಾಲನ್ನು ಪಕ್ಕಕ್ಕೆ ಜಾರಿಸಿ, ಕಷ್ಟವಾಗದಷ್ಟು ಮಾತ್ರ. ಹಿಮ್ಮಡಿ ಹಾಸಿಗೆಯ ಮೇಲೆಯೇ ಇರಲಿ.' },
    { en: 'Slide it slowly back to the middle.', hi: 'पैर को धीरे-धीरे सरकाकर वापस बीच में लाएँ।', kn: 'ಕಾಲನ್ನು ನಿಧಾನವಾಗಿ ಮಧ್ಯಕ್ಕೆ ವಾಪಸ್ ಜಾರಿಸಿ.' },
    { en: 'Take the cloth away before you stand up.', hi: 'खड़े होने से पहले कपड़ा हटा दें।', kn: 'ಎದ್ದು ನಿಲ್ಲುವ ಮೊದಲು, ಪಾದದ ಕೆಳಗಿನ ಬಟ್ಟೆಯನ್ನು ತೆಗೆದು ಪಕ್ಕಕ್ಕೆ ಇಡಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['gluteus-medius'],
    secondary: ['adductors'],
    tertiary: [],
  },
  equipment: ['bed', 'cloth'],
  position: 'lying',
  dose: 'reps',
  precautions: ['hip-load'],
  how: {
    start: { en: 'Lying on the back in the middle of a firm bed, both legs straight and nearly together, a smooth cloth or a plastic bag under one heel.' },
    movement: { en: 'The leg, as straight as it goes, slides out to the side, the toes staying up, and slides back to the middle without crossing it. The bed carries the leg.' },
    ranges: {
      'hip.abduct': [0, 25],
      'hip.rotate': [-10, 10],
      'knee.flex': [0, 10],
    },
    tempo: { en: 'Two to three seconds out, a moment there, two to three back.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Letting the leg roll outwards.' }, { en: 'Bending the knee.' }, { en: 'Tilting the hips to get further.' }],
    avoid: [{ en: 'Standing up with the cloth or bag still under the foot.' }, { en: 'Sliding the leg over the edge of the bed.' }],
  },
  sources: [
    from('cambridgeHip', 'The steps, the leg not rolling out, and 10 times.'),
    from('versusArthritis', 'As far as is comfortable, and 10 times each leg, for people waiting for a hip replacement.'),
    from('camc', 'The start with the toes up, and the knee kept straight.'),
    from('frederick', 'Slow and easy, the breath not held.'),
    ours('How far out in degrees; the cloth, from the heel slide; the muscles, since nobody measured this slide; the edge of the bed; taking the cloth away; the tilting hips.'),
  ],
  checked: null,
  movement: 'lying-leg-slide',
};
