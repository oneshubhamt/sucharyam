import { movement, type PoseSpec } from './movement.ts';
import { FLAT_HAND, bear } from './shared.ts';

/** On the right side, the lower knee bent, the top leg straight and this far up from level. */
const lifted = (up: number): PoseSpec => ({
  middle: { 'pelvis.lean': -90, 'spine.flex': 4, 'neck.flex': 6 },
  left: { 'hip.flex': -2, 'hip.abduct': up, 'hip.rotate': -2, 'knee.flex': 1, 'ankle.flex': 4, 'shoulder.flex': 62, 'shoulder.rotate': -60, 'elbow.flex': 70 },
  right: { 'hip.flex': 40, 'hip.abduct': -4, 'knee.flex': 80, 'ankle.flex': -8, 'shoulder.flex': 118, 'shoulder.abduct': 4, 'elbow.flex': 96, 'forearm.turn': 70 },
});

export const SIDE_LEG_LIFT = movement({
  furniture: { is: 'bed', lying: 'on the right side' },
  keys: [
    { name: 'resting', travel: 2.2, hold: 1, effort: 0, pose: lifted(-12) },
    { name: 'lifted', travel: 1.9, hold: 3, effort: 1, pose: lifted(26) },
  ],
  contacts: [
    { do: 'drop', on: 'bed', by: ['right.hip.side'], sink: 2 },
    { do: 'turn', angle: 'pelvis.lean', on: 'bed', by: ['right.shoulder.side'], sink: 1.6, until: 'touches' },
    { do: 'turn', angle: 'neck.bend', on: 'pillow', by: ['head.right'], sink: 2, until: 'touches' },
    { do: 'turn', angle: 'right.hip.abduct', on: 'bed', by: ['right.knee.side'], sink: 0.7, until: 'touches' },
    { do: 'turn', angle: 'right.hip.rotate', on: 'bed', by: ['right.ankle.side'], sink: 0.4, until: 'touches' },
    { do: 'turn', angle: 'left.hip.abduct', on: 'right leg', by: ['left.thigh.inner', 'left.shank.inner', 'left.foot.inner'], sink: 0.5, until: 'is above' },
    { do: 'arm', side: 'right', on: 'bed', upper: [0, 0, 1], fore: [0.95, 0, 0.3], palm: 'up', sink: 1 },
    { do: 'hand', side: 'left', on: 'bed', reach: [0.18, 0, 0.86], fingers: [0.3, 0, 0.95], swing: 106 },
  ],
  bears: [{ part: 'head', on: 'pillow' }, ...bear('bed', ['right'], ['shoulder', 'hip', 'knee', 'ankle', 'elbow', 'forearm', 'hand']), ...bear('bed', ['left'], FLAT_HAND)],
  works: ['left'],
  view: { yaw: 2, pitch: 28 },
  // The camera may not go so high that the nearer picture, already from above, goes over the top.
  turns: { yaw: [-40, 30], pitch: [18, 44] },
  // From above, where the muscle at the side of the hip is seen at work.
  nearer: { at: 'left.hip', shift: [14, 0, 0], tall: 62, view: { yaw: 2, pitch: 70 }, corner: 'left', shows: 'muscle' },
  arrows: [
    { to: 'lifted', at: 'left.ankle', from: [13, 6, 0], way: [0, 14, 0] },
    { to: 'resting', at: 'left.ankle', from: [13, 20, 0], way: [0, -14, 0] },
  ],
  stills: ['resting', 'lifted'],
});
