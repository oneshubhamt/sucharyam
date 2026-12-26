import type { Exercise } from '../../source/domain/exercise.ts';
import { drafted } from './drafted.ts';

export const SEATED_KNEE_EXTENSION: Exercise = {
  id: 'seated-knee-extension',
  version: 1,
  name: { en: 'Sitting knee straightening', hi: 'बैठकर घुटना सीधा करना', kn: 'ಕುಳಿತು ಮೊಣಕಾಲು ನೇರ ಮಾಡುವುದು' },
  otherNames: [{ en: 'Long-arc quads' }],
  description: {
    en: 'A person sitting on a chair straightens one knee until the leg is out in front, holds, then lowers it slowly.',
    hi: 'कुर्सी पर बैठकर एक घुटना सीधा करना, पैर सामने आने तक, थोड़ा रुकना, फिर धीरे-धीरे नीचे लाना।',
    kn: 'ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತಿರುವ ಒಬ್ಬರು ಕಾಲು ಮುಂದಕ್ಕೆ ಚಾಚುವವರೆಗೆ ಒಂದು ಮೊಣಕಾಲನ್ನು ನೇರ ಮಾಡುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಇಳಿಸುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Sit tall on a firm chair, feet on the floor.', hi: 'मज़बूत कुर्सी पर पीठ सीधी रखकर बैठें, दोनों पैर ज़मीन पर रखें।', kn: 'ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿಯಲ್ಲಿ ಬೆನ್ನು ನೇರ ಮಾಡಿ ಕುಳಿತುಕೊಳ್ಳಿ, ಪಾದಗಳು ನೆಲದ ಮೇಲಿರಲಿ.' },
    { en: 'Pull the toes up towards you.', hi: 'पैर का पंजा ऊपर, अपनी ओर मोड़ें।', kn: 'ಕಾಲ್ಬೆರಳುಗಳು ನಿಮ್ಮ ಕಡೆಗೆ ಬರುವಂತೆ ಪಾದವನ್ನು ಮೇಲಕ್ಕೆ ಬಗ್ಗಿಸಿ.' },
    { en: 'Straighten the knee slowly, as far as it goes.', hi: 'घुटने को धीरे-धीरे सीधा करें, जितना सीधा हो सके।', kn: 'ಮೊಣಕಾಲನ್ನು ನಿಧಾನವಾಗಿ, ಆಗುವಷ್ಟು ನೇರ ಮಾಡಿ.' },
    { en: 'Hold for 3.', hi: 'ऐसे ही रुककर 3 तक गिनें।', kn: '3 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ.' },
    { en: 'Lower slowly.', hi: 'धीरे-धीरे नीचे लाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಇಳಿಸಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['vastus-medialis', 'vastus-lateralis', 'rectus-femoris'],
    secondary: [],
    tertiary: ['tibialis-anterior'],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'reps',
  precautions: ['breath-holding'],
  how: {
    start: { en: 'Sitting tall on a firm chair, the thigh supported, feet on the floor, forearms on the arm rests.' },
    movement: { en: 'The knee straightens as far as it goes, the thigh staying on the seat, and bends slowly back.' },
    ranges: {
      'knee.flex': [0, 100],
      'hip.flex': [70, 100],
    },
    tempo: { en: 'About two seconds up, held three, two down.' },
    breathing: { en: 'Breathe out straightening. Never hold the breath.' },
    mistakes: [{ en: 'Swinging the leg.' }, { en: 'Leaning back.' }],
    avoid: [],
  },
  sources: drafted(8, 17, 'aaos', 'wyeValley'),
  checked: null,
  movement: 'seated-knee-extension',
};
