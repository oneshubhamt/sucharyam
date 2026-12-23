import { SIDES } from '../../source/domain/figure.ts';
import { movement } from './movement.ts';
import { BACK_BEARS, FLAT_FOOT, KNEE_UP, armsDown, bear, lying, onBothSides } from './shared.ts';

export const BRIDGE = movement({
  furniture: { is: 'bed', lying: 'on the back' },
  keys: [
    {
      name: 'down',
      travel: 2.2,
      hold: 0.8,
      effort: 0,
      pose: lying({ middle: { 'pelvis.tilt': -84, 'neck.flex': 6 }, both: { ...KNEE_UP, 'hip.flex': 45, 'hip.abduct': 4, 'knee.flex': 88 } }),
    },
    {
      name: 'lifted',
      travel: 1.8,
      hold: 3,
      effort: 1,
      backAsFirst: true,
      pose: lying({ middle: { 'pelvis.tilt': -126, 'spine.flex': 24, 'neck.flex': 6 }, both: { ...KNEE_UP, 'hip.flex': -8, 'hip.abduct': 4, 'knee.flex': 77 } }),
    },
  ],
  contacts: [
    { do: 'drop', on: 'bed', by: ['blades'], sink: 0.8 },
    { do: 'turn', angle: 'pelvis.tilt', on: 'bed', by: ['seat'], sink: 2.4, until: 'is above' },
    { do: 'stay', by: 'blades' },
    { do: 'turn', angle: 'neck.flex', on: 'pillow', by: ['head.back'], sink: 2.6, until: 'touches' },
    ...onBothSides((side) => ({ do: 'plant', side, on: 'bed' })),
    // Well out, for balance; the far hand is then behind the waist.
    ...armsDown(3.4, 0.25),
  ],
  bears: [...BACK_BEARS, ...bear('bed', SIDES, ['buttock'], ['lifted']), ...bear('bed', SIDES, FLAT_FOOT)],
  works: SIDES,
  view: { yaw: -82, pitch: 21 },
  turns: { yaw: [-295, -65], pitch: [8, 60] },
  arrows: [
    { to: 'lifted', at: 'right.hip', from: [0, 24, 2], way: [0, 14, 0] },
    { to: 'down', at: 'right.hip', from: [0, 40, 2], way: [0, -14, 0] },
  ],
  stills: ['down', 'lifted'],
});
