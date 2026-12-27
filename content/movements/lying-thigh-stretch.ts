import { movement, type PoseSpec } from './movement.ts';
import { bear } from './shared.ts';

/** On the right side, the lower hip and knee bent so that the body does not roll; the top thigh in line with the body, its knee bent so much. */
const drawn = (hip: number, knee: number): PoseSpec => ({
  middle: { 'pelvis.lean': -90, 'spine.flex': 4, 'neck.flex': 6 },
  left: { 'hip.flex': hip, 'hip.abduct': 1, 'knee.flex': knee, 'ankle.flex': -20, 'shoulder.flex': -30, 'shoulder.abduct': 10, 'elbow.flex': 20 },
  right: { 'hip.flex': 42, 'hip.abduct': -4, 'knee.flex': 70, 'ankle.flex': -8, 'shoulder.flex': 118, 'shoulder.abduct': 4, 'elbow.flex': 96, 'forearm.turn': 70 },
});

export const LYING_THIGH_STRETCH = movement({
  furniture: { is: 'bed', lying: 'on the right side', wide: true },
  strap: { is: 'strap', round: 'ankle', side: 'left' },
  keys: [
    { name: 'knee bent', travel: 2.8, hold: 1, effort: 0, pose: drawn(2, 82) },
    { name: 'drawn in', travel: 2.8, hold: 5, effort: 1, pose: drawn(-2, 96) },
  ],
  contacts: [
    { do: 'drop', on: 'bed', by: ['right.hip.side'], sink: 2 },
    { do: 'turn', angle: 'pelvis.lean', on: 'bed', by: ['right.shoulder.side'], sink: 1.6, until: 'touches' },
    { do: 'turn', angle: 'neck.bend', on: 'pillow', by: ['head.right'], sink: 2, until: 'touches' },
    { do: 'turn', angle: 'right.hip.abduct', on: 'bed', by: ['right.knee.side'], sink: 0.7, until: 'touches' },
    { do: 'turn', angle: 'right.hip.rotate', on: 'bed', by: ['right.ankle.side'], sink: 0.4, until: 'touches' },
    { do: 'turn', angle: 'left.hip.abduct', on: 'right leg', by: ['left.thigh.inner', 'left.shank.inner', 'left.foot.inner'], sink: 0.5, until: 'is above' },
    { do: 'arm', side: 'right', on: 'bed', upper: [0, 0, 1], fore: [0.95, 0, 0.3], palm: 'up', sink: 1 },
    { do: 'draw', side: 'left', reach: 0.96, toward: [0, 0.22, -0.5], swing: 170 },
  ],
  bears: [{ part: 'head', on: 'pillow' }, ...bear('bed', ['right'], ['shoulder', 'hip', 'knee', 'ankle', 'elbow', 'forearm', 'hand'])],
  works: ['left'],
  view: { yaw: 157, pitch: 31 },
  nearer: { at: 'left.knee', shift: [10, 2, 0], tall: 84, view: { yaw: 14, pitch: 34 }, corner: 'left' },
  turns: { yaw: [100, 200], pitch: [20, 62] },
  pull: { at: 'drawn in', from: 'left.hip', to: 'left.knee', beside: 17 },
  arrows: [{ to: 'drawn in', at: 'left.ankle', from: [6, -2, -17], way: [-14, 0, -3] }],
  stills: ['knee bent', 'drawn in'],
});
