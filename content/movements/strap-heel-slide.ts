import { movement } from './movement.ts';
import { BED_VIEW, HEAD_BEARS, HIPS_BEAR, LIE_DOWN, LYING_TURNS, bear, legRests, lying } from './shared.ts';

/** On the back, the right heel slid in until the knee is bent so much; the foot stands up, for the strap to pull on. */
const slid = (hip: number, knee: number) => lying({ right: { 'hip.flex': hip, 'hip.abduct': 3, 'hip.rotate': 0, 'knee.flex': knee, 'ankle.flex': -8 } });

/** The heel goes as far as it does by itself, and the strap then takes it a little further. */
export const STRAP_HEEL_SLIDE = movement({
  furniture: { is: 'bed', lying: 'on the back', clothUnder: 'right' },
  strap: { is: 'strap', round: 'sole', side: 'right' },
  keys: [
    { name: 'straight', travel: 3, hold: 0.8, effort: 0, pose: slid(0, 3) },
    { name: 'bent', travel: 2.8, hold: 0.6, effort: 1, pose: slid(44, 82) },
    { name: 'drawn', travel: 1.6, hold: 5, effort: 0.4, pose: slid(54, 100) },
  ],
  contacts: [
    ...LIE_DOWN,
    legRests('left'),
    legRests('right'),
    // The hand on the side of the knee that bends goes wide of it.
    { do: 'draw', side: 'right', reach: 0.9, toward: [0.5, 0.3, 0.2], swing: -20 },
    { do: 'draw', side: 'left', reach: 0.9, toward: [0.15, 0.5, 0.2], swing: -20 },
  ],
  bears: [...HEAD_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], ['calf', 'heel']), ...bear('bed', ['right'], ['heel'])],
  works: ['right'],
  view: BED_VIEW,
  turns: LYING_TURNS,
  arrows: [
    { to: 'bent', at: 'right.ankle', from: [-14, -7, 10], way: [0, 0, -18] },
    { to: 'drawn', at: 'right.ankle', from: [-14, -7, 8], way: [0, 0, -13] },
    { to: 'straight', at: 'right.ankle', from: [-14, -7, -6], way: [0, 0, 18] },
  ],
  stills: ['straight', 'drawn'],
});
