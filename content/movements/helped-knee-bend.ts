import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

/** Sitting tall, the right knee bent so far; the left ankle, crossed in front, pushes it back. */
const bent = (knee: number): PoseSpec => ({
  middle: { 'pelvis.tilt': -3, 'spine.flex': 2 },
  both: { 'hip.flex': 82, 'hip.abduct': 4, 'shoulder.flex': -8, 'shoulder.abduct': 10, 'elbow.flex': 20 },
  left: { 'hip.rotate': 6, 'knee.flex': knee - 6, 'ankle.flex': -14 },
  right: { 'knee.flex': knee },
});

export const HELPED_KNEE_BEND = movement({
  furniture: { is: 'chair', clothUnder: 'right' },
  keys: [
    { name: 'forward', travel: 2.6, hold: 0.8, effort: 0, pose: bent(75) },
    { name: 'as far as it goes', travel: 2.4, hold: 0.8, effort: 1, pose: bent(93) },
    { name: 'helped further', travel: 1.6, hold: 5, effort: 0.4, pose: bent(105) },
  ],
  contacts: [
    { do: 'feet', of: 'right' },
    { do: 'drop', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 1 },
    { do: 'stay', by: 'seat' },
    { do: 'turn', angle: 'right.hip.flex', on: 'seat', by: ['right.thigh.back'], sink: 2.8, until: 'is above' },
    { do: 'plant', side: 'right', on: 'floor', goes: 'along' },
    { do: 'cross', side: 'left' },
    ...onBothSides((side) => ({ do: 'arm', side, on: 'arm rests', upper: [0, 0, -1], fore: [0, 0, 1], palm: 'down', sink: 0.1 })),
  ],
  bears: [...bear('seat', SIDES, ['buttock']), ...bear('seat', ['right'], ['thigh', 'thigh.end']), ...bear('floor', ['right'], FLAT_FOOT), ...bear('arm rests', SIDES, FLAT_HAND)],
  works: ['right'],
  view: { yaw: -84, pitch: 10 },
  arrows: [
    { to: 'helped further', since: 'forward', at: 'left.ankle', from: [0, 6, 24], way: [0, 0, -14], stays: true },
    { to: 'forward', at: 'left.ankle', from: [0, 6, 12], way: [0, 0, 16] },
  ],
  stills: ['forward', 'helped further'],
});
