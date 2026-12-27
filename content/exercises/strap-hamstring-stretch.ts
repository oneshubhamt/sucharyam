import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const STRAP_HAMSTRING_STRETCH: Exercise = {
  id: 'strap-hamstring-stretch',
  version: 1,
  name: { en: 'Back-of-thigh stretch with a strap, lying' },
  otherNames: [{ en: 'Supine hamstring stretch' }, { en: 'Hamstring stretch with a towel' }],
  description: { en: 'A person lying on a bed holds one thigh up with a strap behind it, straightens that knee, and draws the thigh a little nearer.' },
  steps: [
    { en: 'Lie on your back, knees bent, feet flat.' },
    { en: 'Put a strap or a long towel behind one thigh, not behind the knee, and hold both ends.' },
    { en: 'Bring that knee up over your hip. Then straighten it slowly, until you feel a gentle pull behind the thigh. It need not go straight.' },
    { en: 'If you feel nothing yet, draw the thigh a little towards you. Stay there and breathe slowly, your head down. Ease off if the leg tingles.' },
    { en: 'Bend the knee, then lower the foot slowly to the bed.' },
  ],
  kind: 'stretch',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['bed', 'strap'],
  position: 'lying',
  dose: 'time',
  precautions: ['deep-hip-bend', 'breath-holding'],
  how: {
    start: { en: 'Lying on the back, the head on a pillow, both knees bent and the feet flat. A strap or a long towel is behind one thigh, above the knee, an end in each hand.' },
    movement: { en: 'That thigh comes up until it stands nearly upright, the knee still bent. The knee then straightens until there is a gentle pull behind the thigh, the foot loose. Where there is none yet, the hands draw the thigh a little nearer. There it stays. The other foot, the bottom and the head stay down.' },
    ranges: {
      'hip.flex': [40, 90],
      'knee.flex': [20, 100],
    },
    tempo: { en: 'About three seconds up, three to straighten, a long still hold, and as slowly back, the knee bending first.' },
    breathing: { en: 'Breathe slowly all through. Never hold the breath.' },
    mistakes: [{ en: 'The strap behind the knee.' }, { en: 'Bouncing.' }, { en: 'Lifting the head or the bottom to reach further.' }, { en: 'Gripping hard, the arms and shoulders in the air: the elbows rest on the bed.' }],
    avoid: [
      { en: 'Pulling on the knee joint itself.' },
      { en: 'Going on when it tingles, or pain runs below the knee: a pull is right, tingling is not.' },
      { en: 'Starting it after a knee replacement before the surgeon or physiotherapist says so.' },
      { en: 'Going on when lying, or holding the strap, is hard: do the back-of-thigh stretch sitting.' },
      { en: 'Doing it with a back problem before a physiotherapist has said so.' },
      { en: 'Bending the hip past the surgeon\u2019s limit after a hip replacement.' },
    ],
  },
  sources: [
    from('aaosProgram', 'The start with both knees bent; a towel round the thigh for whoever cannot clasp the hands behind the leg; bringing the knee to the chest, straightening it, then pulling gently; 30 to 60 seconds, 2 to 3 times, 4 to 5 days a week; and never pulling at the knee joint.'),
    from('umassHamstring', 'A towel round the back of the thigh, the knee straight or a little bent, as high as is comfortable, 30 to 60 seconds, 2 to 3 times; and not holding the breath.'),
    from('southTeesHamstring', 'No bouncing; asking a physiotherapist first with a back problem; and the other leg straight only as a progression.'),
    from('feland', 'In people aged 65 and over whose muscles were tight there (with the thigh upright, the knee stopped 20 degrees or more short of straight), five days a week for six weeks: 60 seconds gained 2.4 degrees a week, 30 gained 1.3, and 15 gained 0.6.'),
    ours('Stopping at the first gentle pull, and drawing the thigh nearer only where there is none; the angles; the tempo; the foot loose; bending the knee before the leg comes down; tingling as the sign to ease off. None of these sources is about a replaced knee.'),
  ],
  checked: null,
  movement: 'strap-hamstring-stretch',
};
