import type { Exercise } from '../../source/domain/exercise.ts';
import { from, ours } from './sources.ts';

export const SINGLE_LEG_SIT_TO_STAND: Exercise = {
  id: 'single-leg-sit-to-stand',
  version: 1,
  name: { en: 'Sit to stand on one leg' },
  otherNames: [{ en: 'Single-leg sit to stand' }, { en: 'One-leg rise' }],
  description: { en: 'A person sitting on a raised chair, hands on its arm rests, lifts one foot, leans forward, stands up on the other leg alone, then reaches back for the arm rests and slowly sits down on that leg.' },
  steps: [
    { en: 'Use a firm chair with arm rests, its back against a wall, and a counter or a heavy table in front, within reach. A firm, flat cushion or a folded blanket raises the seat.' },
    { en: 'Sit near the front, hands on the arm rests, one foot flat in the middle. Lift the other foot a little.' },
    { en: 'Lean forward until your nose is over your knee, then stand up on that leg, pushing on the arm rests as much as you need.' },
    { en: 'Keep that knee pointing the same way as its toes. If you wobble, put the other foot down at once.' },
    { en: 'Reach back for the arm rests with both hands, then sit down slowly on that leg.' },
  ],
  kind: 'strength',
  collections: ['gym', 'physio'],
  muscles: {
    primary: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'gluteus-maximus', 'gluteus-medius'],
    secondary: ['hamstrings-lateral', 'hamstrings-medial'],
    tertiary: ['adductors', 'soleus', 'erector-spinae'],
  },
  equipment: ['chair', 'blanket'],
  position: 'chair',
  dose: 'reps',
  precautions: ['balance', 'knee-load', 'hip-load', 'deep-hip-bend'],
  how: {
    start: { en: 'Sitting near the front of a firm, raised chair with arm rests, its back against a wall. The working foot is flat, a little behind the knee and under the middle of the body; the other foot is off the floor. Both hands are on the arm rests, and a counter or a heavy table is within reach in front.' },
    movement: { en: 'Lean forward from the hips until the nose is over the knee, then straighten hip and knee together on that leg alone. The hands push on the arm rests until nearly upright, are ready for the support in front while standing, and reach back for them before sitting down slowly on the same leg. Without the hands it is harder, and comes later.' },
    ranges: {
      'knee.flex': [0, 100],
      'hip.flex': [0, 120],
      'hip.abduct': [-10, 5],
      'ankle.flex': [0, 20],
    },
    tempo: { en: 'About four to five seconds up and five down.' },
    breathing: { en: 'Breathe out standing up, in sitting down. Never hold the breath.' },
    mistakes: [{ en: 'Dropping onto the seat.' }, { en: 'Letting the knee fall inward.' }, { en: 'Swinging the body to get up.' }],
    avoid: [
      { en: 'Starting before ten sit to stands on both legs, without hands, are easy.' },
      { en: 'Starting it after a knee replacement before the surgeon or physiotherapist says so.' },
      { en: 'Doing it with poor balance or after a recent fall.' },
      { en: 'Going on when the knee hurts: put both feet down, the stronger one further forward.' },
      { en: 'A chair that can slide, a soft cushion, or a seat so low that leg and hands together cannot lift the body smoothly.' },
      { en: 'Doing it when dizzy.' },
    ],
  },
  sources: [
    from('kings', 'The other foot lifted, the nose over the knee, lowering slowly on one leg, and starting once 8 to 12 ordinary sit to stands with the arms crossed are easy. It does not use the hands; we do at first.'),
    from('southTeesOneLeg', 'The cushion to begin with, the other foot clear of the floor on the way up and down, and arms folded only as a harder step.'),
    from('cambridgeKnee', 'Hip, knee and toes in line, 5 times in 3 sets, as a late exercise on the way back to sport.'),
    from('kingsAdvanced', 'From its standing on one leg: something sturdy in front, and the foot down when losing balance.'),
    from('stGeorges', 'The easier step before it: both feet down, the stronger one further forward.'),
    ours('The hands on the arm rests, the support in front, the angles, the muscles, the tempo and the breathing; its use after a knee replacement, of which none of these speaks; who should not do it.'),
  ],
  checked: null,
  movement: 'single-leg-sit-to-stand',
};
