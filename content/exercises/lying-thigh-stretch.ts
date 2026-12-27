import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const LYING_THIGH_STRETCH: Exercise = {
  id: 'lying-thigh-stretch',
  version: 1,
  name: { en: 'Front-of-thigh stretch, lying on the side' },
  otherNames: [{ en: 'Quadriceps stretch, lying on the side' }, { en: 'Quad stretch' }],
  description: { en: 'A person lying on one side bends the top knee and, with a strap round that ankle, draws the heel back a little nearer to the bottom.' },
  steps: [
    { en: 'Sit on the bed. Put a strap or a long towel round one ankle, and hold both ends in the hand on that side.' },
    { en: 'Lie on your side in the middle of the bed, that leg on top, the lower knee bent.' },
    { en: 'Bend the top knee and bring the heel back behind you, the thigh in line with your body. Do not arch your back.' },
    { en: 'Pull gently on the strap, until you feel a gentle pull at the front of the thigh. Stay there and breathe slowly.' },
    { en: 'Ease off the strap slowly and straighten the knee. Take the strap off before you stand up.' },
  ],
  kind: 'stretch',
  collections: ['physio'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed', 'strap'],
  position: 'lying',
  dose: 'time',
  precautions: ['deep-knee-bend'],
  how: {
    start: { en: 'Lying on the side in the middle of a firm bed, a pillow under the head, the lower hip and knee bent so that the body does not roll. A strap or a long towel is round the ankle of the top leg, both its ends in the hand of the same side, behind the body.' },
    movement: { en: 'The top knee bends and the heel goes back towards the bottom, the thigh level and in line with the body. The hand draws the strap until there is a gentle pull at the front of the thigh, and it stays. The back does not arch, and the body does not roll back.' },
    ranges: {
      'knee.flex': [0, 110],
      'hip.flex': [-10, 40],
    },
    tempo: { en: 'About three seconds to draw it in, a long still hold, and three back.' },
    breathing: { en: 'Breathe slowly all through. Never hold the breath.' },
    mistakes: [{ en: 'Arching or twisting the back.' }, { en: 'Rolling back.' }, { en: 'The thigh going forward: then the pull is lost.' }, { en: 'Bouncing.' }],
    avoid: [
      { en: 'Pulling the heel in until the kneecap hurts.' },
      { en: 'Starting it after a knee replacement before the surgeon or physiotherapist says so.' },
      { en: 'Taking the thigh behind the body after a hip replacement from the front.' },
      { en: 'Standing up or walking with the strap still round the foot.' },
      { en: 'Doing it standing, as it is often taught, before someone has seen that they stand steadily on one leg.' },
    ],
  },
  sources: [
    from('wolverhamptonThigh', 'Lying on the side, the leg to be stretched on top, not rolling back, the heel gently towards the bottom; 20 to 30 seconds, 3 times, twice a day. It has no strap.'),
    from('albertaSide', 'Lying on the side, the affected leg on top, a pillow or the hand under the head; at least 15 to 30 seconds.'),
    from('healthLinkBC', 'For a worn knee, a towel or strap round the lower leg, drawing the heel slowly to the bottom, 15 to 30 seconds, 2 to 4 times. It has the person face down, and gives no standing form.'),
    from('lhsc', 'After a knee replacement, a towel round the ankle, lying on the stomach first and standing only after that; 5 seconds, 10 times, 3 times a day.'),
    from('alberta', 'That the standing form is for whoever is steady on their feet.'),
    from('aaosProgram', 'The same stretch standing, 30 to 60 seconds, 2 to 3 times, 4 to 5 days a week; and not arching or twisting the back.'),
    ours('A strap in a stretch on the side: one source has the side, another the strap. The lower knee bent; the angles; the tempo. On the side rather than face down: nothing presses on the kneecap, and the neck is not turned.'),
  ],
  checked: null,
  movement: 'lying-thigh-stretch',
};
