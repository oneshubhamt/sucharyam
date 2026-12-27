import { movement } from './movement.ts';
import { FLAT_FOOT, HEAD_BEARS, HIPS_BEAR, KNEE_UP, LIE_DOWN, LYING_TURNS, bear, lying } from './shared.ts';

/** On the back, the left knee bent with its foot flat; the right hip and knee bent so much, the foot loose. */
const raised = (hip: number, knee: number, ankle = -14) => lying({ left: KNEE_UP, right: { 'hip.flex': hip, 'hip.abduct': 2, 'hip.rotate': 0, 'knee.flex': knee, 'ankle.flex': ankle } });

export const STRAP_HAMSTRING_STRETCH = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  strap: { is: 'strap', round: 'thigh', side: 'right' },
  keys: [
    { name: 'feet flat', travel: 2.4, hold: 0.8, effort: 0, pose: raised(44, 86, 0) },
    { name: 'knee up', travel: 2.6, hold: 0.8, effort: 0, legDown: 0, pose: raised(78, 90) },
    { name: 'straightened', travel: 3.2, hold: 5, effort: 1, legDown: 0, pose: raised(78, 25) },
    { name: 'knee bent', travel: 2.4, hold: 0, effort: 0, legDown: 0, pose: raised(74, 88) },
  ],
  contacts: [
    ...LIE_DOWN,
    { do: 'plant', side: 'left', on: 'bed' },
    { do: 'plant', side: 'right', on: 'bed', lifts: true },
    { do: 'draw', side: 'right', reach: 0.93, toward: [0.4, 0.3, 0.1], swing: -20 },
    { do: 'draw', side: 'left', reach: 0.93, toward: [0.05, 0.85, 0.1], swing: -20 },
  ],
  bears: [...HEAD_BEARS, ...HIPS_BEAR, ...bear('bed', ['left'], FLAT_FOOT), ...bear('bed', ['right'], FLAT_FOOT, ['knee up', 'straightened', 'knee bent'])],
  works: ['right'],
  view: { yaw: -84, pitch: 12 },
  turns: LYING_TURNS,
  pull: { at: 'straightened', from: 'right.hip', to: 'right.knee', middle: 0.45, beside: 14 },
  arrows: [
    { to: 'straightened', at: 'right.ankle', from: [0, 6, 14], way: [0, 16, -2] },
  ],
  stills: ['knee up', 'straightened'],
});
