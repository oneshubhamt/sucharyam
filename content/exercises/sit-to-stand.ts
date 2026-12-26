import type { Exercise } from '../../source/domain/exercise.ts';

export const SIT_TO_STAND: Exercise = {
  id: 'sit-to-stand',
  version: 1,
  name: { en: 'Sit to stand', hi: 'कुर्सी से उठना-बैठना', kn: 'ಕುರ್ಚಿಯಿಂದ ಎದ್ದು ನಿಲ್ಲುವುದು' },
  otherNames: [{ en: 'Chair stand' }],
  description: {
    en: 'A person sitting on a chair leans forward, stands up without using their hands, then slowly sits down again.',
    hi: 'कुर्सी पर बैठे हुए आगे झुकना, हाथों का सहारा लिए बिना खड़े होना, फिर धीरे-धीरे बैठना।',
    kn: 'ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತಿರುವ ಒಬ್ಬರು ಮುಂದಕ್ಕೆ ಬಾಗಿ, ಕೈ ಊರದೆ ಎದ್ದು ನಿಂತು, ನಂತರ ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಕುಳಿತುಕೊಳ್ಳುತ್ತಾರೆ.',
  },
  steps: [
    { en: 'Sit near the front of the chair, feet hip-width apart.', hi: 'कुर्सी के अगले हिस्से पर बैठें, दोनों पैरों के बीच कूल्हों की चौड़ाई जितनी दूरी रखें।', kn: 'ಕುರ್ಚಿಯ ಮೇಲೆ ಸ್ವಲ್ಪ ಮುಂದೆ ಸರಿದು ಕುಳಿತುಕೊಳ್ಳಿ, ಪಾದಗಳ ನಡುವೆ ಸೊಂಟದ ಅಗಲದಷ್ಟು ಅಂತರ ಇರಲಿ.' },
    { en: 'Lean forward a little.', hi: 'थोड़ा आगे झुकें।', kn: 'ಸ್ವಲ್ಪ ಮುಂದಕ್ಕೆ ಬಾಗಿ.' },
    { en: 'Stand up slowly, using your legs, not your arms.', hi: 'धीरे-धीरे उठें। ज़ोर पैरों से लगाएँ, हाथों से नहीं।', kn: 'ಕೈ ಊರದೆ, ಕಾಲಿನ ಬಲದಿಂದ ನಿಧಾನವಾಗಿ ಎದ್ದು ನಿಲ್ಲಿ.' },
    { en: 'Stand tall, then sit down slowly.', hi: 'उठकर शरीर पूरा सीधा करें, फिर धीरे-धीरे बैठें।', kn: 'ನೇರವಾಗಿ ನಿಲ್ಲಿ, ನಂತರ ನಿಧಾನವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ.' },
  ],
  kind: 'strength',
  collections: ['gym', 'physio'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gluteus-maximus'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial', 'adductors'],
    tertiary: ['erector-spinae', 'soleus', 'gluteus-medius'],
  },
  equipment: ['chair'],
  position: 'chair',
  dose: 'reps',
  precautions: ['balance', 'knee-load'],
  how: {
    start: { en: 'Sitting toward the front of a firm chair against a wall, its seat raised if it is low. Feet flat, hip-width apart, a little behind the knees.' },
    movement: { en: 'Lean forward from the hips until the weight is over the feet, then straighten the hips and knees together. Go down the same way.' },
    ranges: {
      'knee.flex': [0, 105],
      'hip.flex': [0, 120],
      'ankle.flex': [0, 20],
      'pelvis.tilt': [-5, 40],
      'spine.flex': [0, 25],
    },
    tempo: { en: 'About five seconds each way; the slower the better.' },
    breathing: { en: 'Breathe out standing up, in sitting down. Never hold the breath.' },
    mistakes: [{ en: 'Dropping onto the seat.' }, { en: 'Letting the knees fall inward.' }, { en: 'Pushing up with the hands.' }],
    avoid: [{ en: 'A chair that can slide, or one so low that it cannot be done without a push: a cot or a low stool is much harder.' }, { en: 'Walking off at once: stand still a moment first.' }],
  },
  sources: [
    {
      title: 'NHS, Strength exercises: Sit-to-stand (last reviewed 28 February 2024)',
      url: 'https://www.nhs.uk/live-well/exercise/strength-exercises/',
      gives: 'The starting position and the steps.',
    },
    {
      title: 'Schenkman M and others, Whole-body movements during rising to standing from sitting. Physical Therapy 1990;70:638-648',
      url: 'https://doi.org/10.1093/ptj/70.10.638',
      gives: 'The order of the movement: lean forward, leave the seat until the ankles are bent most, then straighten.',
    },
    {
      title: 'Drafted with the figure, for a physiotherapist to check',
      gives: 'The joint angles and their ranges, the muscles, the tempo, the breathing, and what to avoid.',
    },
  ],
  checked: null,
  movement: 'sit-to-stand',
};
