import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const HELPED_KNEE_BEND: Exercise = {
  id: 'helped-knee-bend',
  version: 1,
  name: { en: 'Sitting knee bend, helped by the other leg' },
  otherNames: [{ en: 'Knee bend with over-pressure' }, { en: 'Seated knee bend stretch' }],
  description: { en: 'A person sitting on a chair slides one foot back under it, then the other foot, crossed in front of that ankle, presses it back a little further.' },
  steps: [
    { en: 'Sit on a firm chair, the foot of the stiff knee on a smooth cloth on the floor.' },
    { en: 'Cross the other ankle in front of it.' },
    { en: 'Slide the foot back under the chair, as far as is comfortable. Then press it gently a little further with the other foot, to a stretch, not to pain.' },
    { en: 'Hold for 5, breathing normally. Ease off slowly, then slide it slowly forward again.' },
    { en: 'Take the cloth away before you stand up.' },
  ],
  kind: 'mobility',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: [],
    tertiary: [],
  },
  equipment: ['chair', 'cloth'],
  position: 'chair',
  dose: 'reps',
  precautions: ['deep-knee-bend'],
  how: {
    start: { en: 'Sitting tall on a firm chair, the whole thigh on the seat, the foot of the stiff knee flat on a cloth on a smooth floor, the other ankle crossed in front of it, forearms on the arm rests.' },
    movement: { en: 'The stiff knee bends by itself as far as is comfortable, the foot sliding back. The other leg then presses it back steadily a little further, the stiff leg letting itself be moved. It stays there, eases off, and slides forward. The bottom stays on the seat.' },
    ranges: {
      'knee.flex': [60, 115],
      'hip.flex': [70, 100],
      'ankle.flex': [-28, 20],
    },
    tempo: { en: 'Two to three seconds back, a second or two of gentle pressing, held five, eased off slowly.' },
    breathing: { en: 'Breathe normally throughout.' },
    mistakes: [{ en: 'Lifting the hip or leaning to one side.' }, { en: 'A jerk in place of a steady push.' }, { en: 'Turning the foot.' }, { en: 'Putting the helping foot behind: that holds the leg up, and is another exercise.' }],
    avoid: [
      { en: 'Pushing hard into pain. A stretch is right.' },
      { en: 'Starting it after a knee replacement before the surgeon or physiotherapist says so.' },
      { en: 'Going on when the pain lasts more than half an hour after it, or grows: press less.' },
      { en: 'Standing up with the cloth still under the foot.' },
    ],
  },
  sources: [
    from('kingsIntermediate', 'Something smooth under the foot (from its plain knee bend); the other foot over the top of this one, pushing it back, up to 5 seconds, 10 times, three times a day, once the basic exercises are comfortable; and stopping if it makes the pain worse.'),
    from('southampton', 'The thigh whole on the seat, the good foot crossed in front, as far as it goes, 10 times, three times a day, from two weeks after surgery, or sooner if the first exercises are too easy.'),
    from('swleoc', 'Sliding back by itself as far as it goes before pain starts, and the good foot then pushing it further. It prints this under the name "Knee hangs".'),
    from('twinCities', 'A longer hold, 10 seconds or as tolerated, and letting go gently.'),
    from('westHertfordshire', 'That pain lasting more than 30 minutes, or growing, means pressing less or doing it less often (after a knee replacement).'),
    from('aaosAfterKnee', 'That the good foot behind the heel is another, earlier exercise, to hold the leg up.'),
    ours('The angles; the tempo; that the push stays gentle and stops at a stretch; the mistakes; who waits for the surgeon or physiotherapist.'),
  ],
  checked: null,
  movement: 'helped-knee-bend',
};
