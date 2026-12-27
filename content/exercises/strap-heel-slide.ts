import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const STRAP_HEEL_SLIDE: Exercise = {
  id: 'strap-heel-slide',
  version: 1,
  name: { en: 'Heel slide with a strap' },
  otherNames: [{ en: 'Assisted knee bend' }, { en: 'Assisted knee flexion' }],
  description: { en: 'A person lying on a bed slides one heel towards them, then pulls gently on a strap round that foot, so that the knee bends a little further.' },
  steps: [
    { en: 'Sit on the bed, a smooth cloth under one heel. Put a strap or a long cotton scarf, about 2 metres, round the middle of that foot. Hold both ends and lie back.' },
    { en: 'Slide the heel towards you, as far as is comfortable.' },
    { en: 'Pull gently on the strap for a little more bend, to a stretch, not to pain. Hold for 5, breathing normally.' },
    { en: 'Ease off the strap slowly. Then slide the heel slowly back, the knee as straight as it goes.' },
    { en: 'Take the cloth and the strap away before you stand up.' },
  ],
  kind: 'mobility',
  collections: ['physio'],
  muscles: {
    primary: ['hamstrings-lateral', 'hamstrings-medial'],
    secondary: [],
    tertiary: ['hip-flexors'],
  },
  equipment: ['bed', 'cloth', 'strap'],
  position: 'lying',
  dose: 'reps',
  precautions: ['deep-knee-bend'],
  how: {
    start: { en: 'Lying on the back on a firm bed, both legs straight, a smooth cloth under the heel of the stiff leg, a strap or a long cotton scarf, about two metres, round the middle of that foot, an end in each hand, the elbows on the bed.' },
    movement: { en: 'The heel slides towards the bottom as far as the knee bends by itself. Then the hands draw the strap in, and the knee bends a little further and stays there. The strap is eased off slowly and the heel slides back. The heel stays on the bed, and the kneecap points up, all the way.' },
    ranges: {
      'knee.flex': [0, 110],
      'hip.flex': [-14, 65],
      'ankle.flex': [-25, 10],
    },
    tempo: { en: 'About three seconds up, one or two of gentle pulling, held five, three back.' },
    breathing: { en: 'Breathe normally throughout. Never hold the breath.' },
    mistakes: [{ en: 'Winding the strap round the hands, so that it cannot be let go.' }, { en: 'Pulling before the knee has bent as far as it goes by itself.' }, { en: 'A jerk in place of a steady pull.' }, { en: 'Letting the knee fall in or out.' }, { en: 'The strap round the toes, where it slips off.' }],
    avoid: [
      { en: 'Pulling hard into pain. A stretch is right.' },
      { en: 'Starting it after a knee replacement before the surgeon or physiotherapist says so.' },
      { en: 'Going on when the pain lasts more than half an hour after it, or grows: pull less.' },
      { en: 'Going on with the strap when it hurts: do the plain heel slide instead.' },
      { en: 'Bending further while the wound over the knee pulls open, weeps or is not healed.' },
      { en: 'Standing up with the cloth still under the foot, or the strap still round it.' },
    ],
  },
  sources: [
    from('aahks', 'Lying on the back, a sock so that the foot slides, the kneecap to the ceiling, held 5 seconds, 3 sets of 10; and a strap to go a little further (after a knee replacement).'),
    from('royalWolverhampton', 'A band round the foot, bending as far as possible first, then a gentle pull for a little more, held 10 seconds, 10 times, three to four times a day, from two weeks after a knee replacement. It has the person sitting up.'),
    from('westHertfordshire', 'Lying or sitting up, a towel round the foot, bending as far as the knee goes while pulling the towel to bend it more; two to three seconds, 10 times, three times a day; and that pain lasting more than 30 minutes, or growing, means less force or less often (after a knee replacement). It sets no wait.'),
    from('aaosAfterKnee', 'Another form, the towel over the front of the leg just above the foot, held 5 to 10 seconds (after a knee replacement).'),
    ours('The strap round the middle of the foot, and its length; a cloth where a source has a sock; the angles; the tempo; the mistakes.'),
  ],
  checked: null,
  movement: 'strap-heel-slide',
};
