import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Sitting tall, the right knee bent so far. */
const bent = (knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': -3, 'spine.flex': 2 },
  both: { 'hip.flex': 82, 'hip.abduct': 4, 'knee.flex': 88, 'shoulder.flex': -8, 'shoulder.abduct': 10, 'elbow.flex': 20 },
  left: { 'hip.abduct': 8, 'knee.flex': 76 },
  right: { 'knee.flex': knee },
});

export const SEATED_KNEE_BEND = movement({
  furniture: { is: 'chair', clothUnder: 'right' },
  keys: [
    { name: 'forward', travel: 2.6, hold: 0.8, effort: 0, pose: bent(63) },
    { name: 'under the chair', travel: 2.6, hold: 5, effort: 1, pose: bent(104) },
  ],
  contacts: [
    { do: 'feet', of: 'left' },
    { do: 'drop', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 1 },
    ...onBothSides((side) => ({ do: 'turn', angle: `${side}.hip.flex`, on: 'seat', by: [`${side}.thigh.back`], sink: 2.6, until: 'is above' })),
    { do: 'plant', side: 'left', on: 'floor' },
    { do: 'plant', side: 'right', on: 'floor', goes: 'along' },
    ...onBothSides((side) => ({ do: 'arm', side, on: 'arm rests', upper: [0, 0, -1], fore: [0, 0, 1], palm: 'down', sink: 0.1 })),
  ],
  bears: [...bear('seat', SIDES, ['buttock', 'thigh', 'thigh.end']), ...bear('floor', SIDES, FLAT_FOOT), ...bear('arm rests', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -98, pitch: 16 },
  arrows: [
    { to: 'under the chair', at: 'right.ankle', from: [-14, -7, 14], way: [0, 0, -18] },
    { to: 'forward', at: 'right.ankle', from: [-14, -7, 0], way: [0, 0, 18] },
  ],
  stills: ['forward', 'under the chair'],
});
