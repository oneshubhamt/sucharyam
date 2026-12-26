import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const CHAIR_PUSH_UP: Exercise = {
  id: 'chair-push-up',
  version: 1,
  name: { en: 'Arm push-up in a chair', hi: 'कुर्सी पर हाथों के ज़ोर से थोड़ा ऊपर उठना', kn: 'ಕುರ್ಚಿಯಲ್ಲಿ ಕೈ ಊರಿ ದೇಹ ಎತ್ತುವುದು' },
  otherNames: [{ en: 'Chair push-up' }, { en: 'Armchair push-up' }],
  description: { en: 'A person sitting in a chair with arm rests presses down with both hands, lifts the bottom a little off the seat, holds a moment, then lowers slowly.', hi: 'हत्थे वाली कुर्सी पर बैठकर दोनों हाथों से हत्थों पर ज़ोर देना, शरीर को सीट से थोड़ा ऊपर उठाना, थोड़ा रुकना, फिर धीरे-धीरे वापस बैठना।', kn: 'ಕೈ ಇಡಲು ಹಿಡಿಕೆ ಇರುವ ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತಿರುವ ಒಬ್ಬರು ಎರಡೂ ಕೈಗಳಿಂದ ಹಿಡಿಕೆಗಳನ್ನು ಕೆಳಕ್ಕೆ ಒತ್ತಿ, ದೇಹವನ್ನು ಸೀಟಿನಿಂದ ಸ್ವಲ್ಪ ಮೇಲಕ್ಕೆ ಎತ್ತುತ್ತಾರೆ. ಸ್ವಲ್ಪ ಹೊತ್ತು ಹಾಗೆಯೇ ಇದ್ದು, ನಂತರ ನಿಧಾನವಾಗಿ ಕುಳಿತುಕೊಳ್ಳುತ್ತಾರೆ.' },
  steps: [
    { en: 'Use a firm chair with arm rests, its back against a wall.', hi: 'हत्थे वाली मज़बूत कुर्सी लें और उसकी पीठ दीवार से सटाकर रखें।', kn: 'ಕೈ ಇಡಲು ಹಿಡಿಕೆ ಇರುವ ಗಟ್ಟಿಯಾದ ಕುರ್ಚಿ ಬಳಸಿ, ಕುರ್ಚಿಯ ಹಿಂಬದಿ ಗೋಡೆಗೆ ತಾಗಿರಲಿ.' },
    { en: 'Put your hands on the arm rests, feet flat on the floor.', hi: 'दोनों हाथ हत्थों पर रखें, तलवे ज़मीन पर टिकाएँ।', kn: 'ಎರಡೂ ಕೈಗಳನ್ನು ಹಿಡಿಕೆಗಳ ಮೇಲೆ ಇಡಿ, ಪಾದಗಳನ್ನು ನೆಲದ ಮೇಲೆ ಪೂರ್ತಿ ಊರಿ.' },
    { en: 'Breathe out and press down with your hands, until your bottom is a little off the seat.', hi: 'साँस छोड़ते हुए हाथों से हत्थों पर ज़ोर दें और शरीर को सीट से थोड़ा ऊपर उठाएँ।', kn: 'ಉಸಿರು ಬಿಡುತ್ತಾ, ಕೈಗಳಿಂದ ಹಿಡಿಕೆಗಳನ್ನು ಕೆಳಕ್ಕೆ ಒತ್ತಿ, ದೇಹವನ್ನು ಸೀಟಿನಿಂದ ಸ್ವಲ್ಪ ಮೇಲಕ್ಕೆ ಎತ್ತಿ.' },
    { en: 'Hold for 2. Push more with your arms than with your legs.', hi: 'ऐसे ही रुककर 2 तक गिनें। हाथों से ज़्यादा ज़ोर लगाएँ, पैरों से कम।', kn: '2 ಎಣಿಸುವವರೆಗೆ ಹಾಗೇ ಇರಿ. ಕಾಲುಗಳಿಗಿಂತ ಕೈಗಳಿಂದ ಹೆಚ್ಚು ಬಲ ಹಾಕಿ.' },
    { en: 'Sit back down slowly.', hi: 'धीरे-धीरे वापस बैठ जाएँ।', kn: 'ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಕುಳಿತುಕೊಳ್ಳಿ.' },
  ],
  kind: 'strength',
  collections: ['physio'],
  muscles: {
    primary: ['triceps', 'latissimus-dorsi'],
    secondary: ['pectoralis-major'],
    tertiary: [],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'reps',
  precautions: ['shoulder-load', 'breath-holding'],
  how: {
    start: { en: 'Sitting in a sturdy chair with fixed arm rests, no wheels, its back against a wall. Hands on the rests beside the thighs, elbows bent, feet flat on the floor.' },
    movement: { en: 'The hands press down, the elbows straighten and the shoulders stay down, until the bottom is a little off the seat, the trunk nearly upright. The feet stay on the floor and help only as much as they must.' },
    ranges: {
      'hip.flex': [75, 105],
      'knee.flex': [75, 95],
      'elbow.flex': [0, 100],
    },
    tempo: { en: 'About two seconds up, held one or two, two down.' },
    breathing: { en: 'Breathe out pressing up, in coming down. Never hold the breath.' },
    mistakes: [{ en: 'Standing up with the legs instead.' }, { en: 'Dropping back onto the seat.' }, { en: 'Shrugging the shoulders to the ears.' }, { en: 'Poking the chin forward.' }],
    avoid: [{ en: 'Doing it with a painful wrist, elbow or shoulder.' }, { en: 'A light plastic chair, one with wheels, loose arm rests, or one that can slide or tip.' }, { en: 'Straining with high blood pressure: a hard push with the breath held pushes it up.' }],
  },
  sources: [
    from('wyeValley', 'The start, straightening the elbows and pushing the shoulders down, the chin, and 10 times before surgery.'),
    from('camc', 'The arm rests, not pushing with the legs, and that it takes practice.'),
    from('britishColumbia', 'The elbows bent at first, coming down slowly, and that the back of the upper arm works.'),
    from('frederick', 'Slow up and down, the breath not held.'),
    from('reyes', 'The muscles, in men whose legs could not help.'),
    from('heartFoundation', 'Breathing out during the hardest part.'),
    from('harvard', 'That a hard effort with the breath held pushes the blood pressure up.'),
    ours('How high; the chair against a wall and the kind of chair; who should leave it out; the short hold; the feet helping a little; the angles.'),
  ],
  checked: null,
  movement: 'chair-push-up',
};
