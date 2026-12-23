import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Sitting tall, thighs sloping down a little to lie on the seat all along, however the pelvis tilts. */
const seated = (tilt: number, knee: number, ankle: number): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'spine.flex': 2 },
  both: { 'hip.flex': 85 + tilt, 'hip.abduct': 4, 'knee.flex': 88, 'shoulder.flex': -8, 'shoulder.abduct': 10, 'elbow.flex': 20 },
  right: { 'knee.flex': knee, 'ankle.flex': ankle },
});

export const SEATED_KNEE_EXTENSION = movement({
  furniture: { is: 'chair' },
  keys: [
    { name: 'bent', travel: 2.1, hold: 0.8, effort: 0, pose: seated(-3, 90, 0) },
    { name: 'straight', travel: 1.9, hold: 3, effort: 1, legDown: 0, pose: seated(-5, 2, 6) },
  ],
  contacts: [
    { do: 'drop', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 1 },
    { do: 'stay', by: 'seat' },
    ...onBothSides((side) => ({ do: 'turn', angle: `${side}.hip.flex`, on: 'seat', by: [`${side}.thigh.back`], sink: 2.6, until: 'is above' })),
    { do: 'plant', side: 'left', on: 'floor' },
    { do: 'plant', side: 'right', on: 'floor', lifts: true },
    ...onBothSides((side) => ({ do: 'arm', side, on: 'arm rests', upper: [0, 0, -1], fore: [0, 0, 1], palm: 'down', sink: 0.1 })),
  ],
  bears: [...bear('seat', SIDES, ['buttock', 'thigh', 'thigh.end']), ...bear('floor', ['left'], FLAT_FOOT), ...bear('floor', ['right'], FLAT_FOOT, ['straight']), ...bear('arm rests', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -58, pitch: 9 },
  arrows: [
    { to: 'straight', at: 'right.ankle', from: [0, 0, 26], way: [0, 15, 3] },
    { to: 'bent', at: 'right.ankle', from: [0, 15, 29], way: [0, -15, -3] },
  ],
  stills: ['bent', 'straight'],
});
